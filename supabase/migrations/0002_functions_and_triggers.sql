-- ============================================================================
-- SkillSwap Campus — Migration 0002: Security Helpers, Triggers & RPC Workflows
-- ============================================================================

-- Non-exposed private schema for internal security helpers
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 1. Role & Suspension Checks (Zero-arg: always evaluates caller's own auth.uid())
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(
    EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = (select auth.uid())
        AND role = 'admin'
    ),
    FALSE
  );
$$;

CREATE OR REPLACE FUNCTION private.is_not_suspended()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(
    EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE user_id = (select auth.uid())
        AND is_suspended = FALSE
    ),
    FALSE
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_not_suspended() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_not_suspended() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Sync profiles -> public_profiles & protect privileged columns
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_public_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.public_profiles (
    id,
    user_id,
    full_name,
    university,
    department,
    semester,
    bio,
    avatar_url,
    preferred_language,
    availability,
    preferred_learning_method,
    is_demo,
    is_suspended,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.user_id,
    NEW.full_name,
    NEW.university,
    NEW.department,
    NEW.semester,
    NEW.bio,
    NEW.avatar_url,
    NEW.preferred_language,
    NEW.availability,
    NEW.preferred_learning_method,
    NEW.is_demo,
    NEW.is_suspended,
    NEW.created_at,
    NEW.updated_at
  )
  ON CONFLICT (id) DO UPDATE SET
    user_id = EXCLUDED.user_id,
    full_name = EXCLUDED.full_name,
    university = EXCLUDED.university,
    department = EXCLUDED.department,
    semester = EXCLUDED.semester,
    bio = EXCLUDED.bio,
    avatar_url = EXCLUDED.avatar_url,
    preferred_language = EXCLUDED.preferred_language,
    availability = EXCLUDED.availability,
    preferred_learning_method = EXCLUDED.preferred_learning_method,
    is_demo = EXCLUDED.is_demo,
    is_suspended = EXCLUDED.is_suspended,
    updated_at = EXCLUDED.updated_at;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_public_profile
  AFTER INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_public_profile();

CREATE OR REPLACE FUNCTION public.protect_profile_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF (select auth.uid()) IS NOT NULL AND NOT private.is_admin() THEN
    NEW.user_id := OLD.user_id;
    NEW.is_demo := OLD.is_demo;
    NEW.is_suspended := OLD.is_suspended;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_profile_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_columns();

-- ----------------------------------------------------------------------------
-- 3. Auth Signup Trigger: Auto-create Profile & Student Role
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_full_name TEXT;
BEGIN
  v_full_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(NEW.email, 'Student'), '@', 1)
  );

  INSERT INTO public.profiles (
    user_id,
    full_name,
    email,
    university,
    department,
    semester,
    student_id,
    avatar_url,
    preferred_language,
    availability,
    preferred_learning_method,
    is_demo,
    is_suspended
  )
  VALUES (
    NEW.id,
    v_full_name,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'university', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'department', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'semester', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'student_id', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', ''),
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'preferred_language', ''), 'English'),
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'availability', ''), 'Flexible'),
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'preferred_learning_method', ''), 'Both'),
    FALSE,
    FALSE
  )
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 4. Enforce Owner profile_id on Skills, Posts, and Comments
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.attach_owner_profile_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_caller UUID := (select auth.uid());
  v_profile_id UUID;
BEGIN
  IF v_caller IS NOT NULL THEN
    SELECT id INTO v_profile_id
    FROM public.public_profiles
    WHERE user_id = v_caller;

    IF v_profile_id IS NULL THEN
      RAISE EXCEPTION 'Student profile not found for authenticated user';
    END IF;

    NEW.user_id := v_caller;
    NEW.profile_id := v_profile_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_skills_attach_owner
  BEFORE INSERT ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.attach_owner_profile_id();

CREATE TRIGGER trg_posts_attach_owner
  BEFORE INSERT ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.attach_owner_profile_id();

CREATE TRIGGER trg_post_comments_attach_owner
  BEFORE INSERT ON public.post_comments
  FOR EACH ROW EXECUTE FUNCTION public.attach_owner_profile_id();

-- ----------------------------------------------------------------------------
-- 5. Internal Notification Helper (Private Schema — Not Exposed to Data API)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.create_notification(
  p_user_id UUID,
  p_actor_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_related_entity_id UUID DEFAULT NULL,
  p_related_route TEXT DEFAULT ''
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_user_id IS NULL OR p_user_id = p_actor_id THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.notifications
    WHERE user_id = p_user_id
      AND actor_id IS NOT DISTINCT FROM p_actor_id
      AND type = p_type
      AND related_entity_id IS NOT DISTINCT FROM p_related_entity_id
      AND is_read = FALSE
  ) THEN
    RETURN;
  END IF;

  INSERT INTO public.notifications (
    user_id,
    actor_id,
    type,
    title,
    message,
    related_entity_id,
    related_route
  )
  VALUES (
    p_user_id,
    p_actor_id,
    p_type,
    p_title,
    p_message,
    p_related_entity_id,
    p_related_route
  );
END;
$$;

REVOKE ALL ON FUNCTION private.create_notification(UUID, UUID, TEXT, TEXT, TEXT, UUID, TEXT)
  FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. Learning Request Workflow RPCs
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_learning_request(
  p_skill_id UUID,
  p_message TEXT,
  p_preferred_method TEXT DEFAULT 'Both',
  p_preferred_datetime TEXT DEFAULT '',
  p_additional_details TEXT DEFAULT ''
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_caller UUID := (select auth.uid());
  v_skill RECORD;
  v_learner_name TEXT;
  v_request_id UUID;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT private.is_not_suspended() THEN
    RAISE EXCEPTION 'Your account is currently suspended';
  END IF;

  SELECT s.id, s.user_id, s.title, s.status
  INTO v_skill
  FROM public.skills s
  WHERE s.id = p_skill_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Skill not found';
  END IF;

  IF v_skill.status <> 'published' THEN
    RAISE EXCEPTION 'This skill is not currently published';
  END IF;

  IF v_skill.user_id IS NULL THEN
    RAISE EXCEPTION 'Demo showcase listings cannot receive live requests. Choose a skill posted by a registered student.';
  END IF;

  IF v_skill.user_id = v_caller THEN
    RAISE EXCEPTION 'You cannot send a learning request for your own skill';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.learning_requests
    WHERE learner_id = v_caller
      AND skill_id = p_skill_id
      AND status IN ('pending', 'accepted')
  ) THEN
    RAISE EXCEPTION 'You already have an active learning request for this skill';
  END IF;

  SELECT full_name INTO v_learner_name
  FROM public.public_profiles
  WHERE user_id = v_caller;

  INSERT INTO public.learning_requests (
    learner_id,
    skill_id,
    teacher_id,
    message,
    preferred_method,
    preferred_datetime,
    additional_details,
    status
  )
  VALUES (
    v_caller,
    p_skill_id,
    v_skill.user_id,
    trim(p_message),
    p_preferred_method,
    COALESCE(trim(p_preferred_datetime), ''),
    COALESCE(trim(p_additional_details), ''),
    'pending'
  )
  RETURNING id INTO v_request_id;

  PERFORM private.create_notification(
    v_skill.user_id,
    v_caller,
    'learning_request',
    'New learning request',
    COALESCE(v_learner_name, 'A student') || ' wants to learn "' || v_skill.title || '" from you.',
    v_request_id,
    '/requests'
  );

  RETURN v_request_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.respond_to_learning_request(
  p_request_id UUID,
  p_action TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_caller UUID := (select auth.uid());
  v_req RECORD;
  v_skill_title TEXT;
  v_teacher_name TEXT;
  v_learner_name TEXT;
  v_connection_id UUID;
  v_conversation_id UUID;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT private.is_not_suspended() THEN
    RAISE EXCEPTION 'Account is suspended';
  END IF;

  IF p_action NOT IN ('accept', 'reject', 'cancel', 'complete') THEN
    RAISE EXCEPTION 'Invalid request action';
  END IF;

  SELECT * INTO v_req
  FROM public.learning_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Learning request not found';
  END IF;

  SELECT title INTO v_skill_title FROM public.skills WHERE id = v_req.skill_id;
  SELECT full_name INTO v_teacher_name FROM public.public_profiles WHERE user_id = v_req.teacher_id;
  SELECT full_name INTO v_learner_name FROM public.public_profiles WHERE user_id = v_req.learner_id;

  IF p_action = 'accept' THEN
    IF v_req.teacher_id <> v_caller THEN
      RAISE EXCEPTION 'Only the skill owner can accept this request';
    END IF;
    IF v_req.status <> 'pending' THEN
      RAISE EXCEPTION 'Only pending requests can be accepted';
    END IF;

    UPDATE public.learning_requests
    SET status = 'accepted'
    WHERE id = p_request_id;

    SELECT id INTO v_connection_id
    FROM public.connections
    WHERE LEAST(user_a, user_b) = LEAST(v_req.teacher_id, v_req.learner_id)
      AND GREATEST(user_a, user_b) = GREATEST(v_req.teacher_id, v_req.learner_id)
      AND COALESCE(skill_id, '00000000-0000-0000-0000-000000000000'::uuid) =
          COALESCE(v_req.skill_id, '00000000-0000-0000-0000-000000000000'::uuid)
      AND status = 'active'
    LIMIT 1;

    IF v_connection_id IS NULL THEN
      INSERT INTO public.connections (user_a, user_b, skill_id, request_id, status)
      VALUES (v_req.teacher_id, v_req.learner_id, v_req.skill_id, v_req.id, 'active')
      RETURNING id INTO v_connection_id;
    END IF;

    INSERT INTO public.conversations (connection_id, student_1_id, student_2_id)
    VALUES (
      v_connection_id,
      LEAST(v_req.teacher_id, v_req.learner_id),
      GREATEST(v_req.teacher_id, v_req.learner_id)
    )
    ON CONFLICT (connection_id) DO NOTHING
    RETURNING id INTO v_conversation_id;

    IF v_conversation_id IS NULL THEN
      SELECT id INTO v_conversation_id
      FROM public.conversations
      WHERE connection_id = v_connection_id;
    END IF;

    PERFORM private.create_notification(
      v_req.learner_id,
      v_req.teacher_id,
      'request_accepted',
      'Learning request accepted!',
      COALESCE(v_teacher_name, 'Your teacher') || ' accepted your request for "' || COALESCE(v_skill_title, 'a skill') || '". Start chatting now!',
      v_conversation_id,
      '/messages/' || v_conversation_id::text
    );

    PERFORM private.create_notification(
      v_req.teacher_id,
      v_req.learner_id,
      'connection_created',
      'New student connection',
      'You are now connected with ' || COALESCE(v_learner_name, 'a student') || ' for "' || COALESCE(v_skill_title, 'a skill') || '".',
      v_connection_id,
      '/messages/' || v_conversation_id::text
    );

    RETURN jsonb_build_object(
      'status', 'accepted',
      'connection_id', v_connection_id,
      'conversation_id', v_conversation_id
    );

  ELSIF p_action = 'reject' THEN
    IF v_req.teacher_id <> v_caller THEN
      RAISE EXCEPTION 'Only the skill owner can reject this request';
    END IF;
    IF v_req.status <> 'pending' THEN
      RAISE EXCEPTION 'Only pending requests can be rejected';
    END IF;

    UPDATE public.learning_requests SET status = 'rejected' WHERE id = p_request_id;

    PERFORM private.create_notification(
      v_req.learner_id,
      v_req.teacher_id,
      'request_rejected',
      'Learning request update',
      COALESCE(v_teacher_name, 'The teacher') || ' declined your request for "' || COALESCE(v_skill_title, 'a skill') || '".',
      p_request_id,
      '/my-learning'
    );

    RETURN jsonb_build_object('status', 'rejected');

  ELSIF p_action = 'cancel' THEN
    IF v_req.learner_id <> v_caller THEN
      RAISE EXCEPTION 'Only the requester can cancel this request';
    END IF;
    IF v_req.status <> 'pending' THEN
      RAISE EXCEPTION 'Only pending requests can be cancelled';
    END IF;

    UPDATE public.learning_requests SET status = 'cancelled' WHERE id = p_request_id;
    RETURN jsonb_build_object('status', 'cancelled');

  ELSIF p_action = 'complete' THEN
    IF v_req.learner_id <> v_caller AND v_req.teacher_id <> v_caller THEN
      RAISE EXCEPTION 'Unauthorized to complete this learning request';
    END IF;
    IF v_req.status <> 'accepted' THEN
      RAISE EXCEPTION 'Only accepted requests can be marked completed';
    END IF;

    UPDATE public.learning_requests SET status = 'completed' WHERE id = p_request_id;
    UPDATE public.connections SET status = 'completed' WHERE request_id = p_request_id AND status = 'active';
    RETURN jsonb_build_object('status', 'completed');
  END IF;

  RETURN jsonb_build_object('status', 'ok');
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. Connections Management RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.remove_connection(p_connection_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_caller UUID := (select auth.uid());
  v_conn RECORD;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_conn
  FROM public.connections
  WHERE id = p_connection_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Connection not found';
  END IF;

  IF v_conn.user_a <> v_caller AND v_conn.user_b <> v_caller AND NOT private.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized to remove this connection';
  END IF;

  UPDATE public.connections
  SET status = 'removed'
  WHERE id = p_connection_id;
END;
$$;

-- ----------------------------------------------------------------------------
-- 8. Realtime Chat Triggers & Helpers
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.on_message_inserted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_conv RECORD;
  v_recipient UUID;
  v_sender_name TEXT;
BEGIN
  SELECT * INTO v_conv
  FROM public.conversations
  WHERE id = NEW.conversation_id;

  IF FOUND THEN
    UPDATE public.conversations
    SET last_message_at = NEW.created_at
    WHERE id = NEW.conversation_id;

    v_recipient := CASE
      WHEN v_conv.student_1_id = NEW.sender_id THEN v_conv.student_2_id
      ELSE v_conv.student_1_id
    END;

    SELECT full_name INTO v_sender_name
    FROM public.public_profiles
    WHERE user_id = NEW.sender_id;

    PERFORM private.create_notification(
      v_recipient,
      NEW.sender_id,
      'new_message',
      'New message from ' || COALESCE(v_sender_name, 'a student'),
      left(NEW.message_text, 120),
      NEW.conversation_id,
      '/messages/' || NEW.conversation_id::text
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_on_message_inserted
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.on_message_inserted();

CREATE OR REPLACE FUNCTION public.mark_conversation_read(p_conversation_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_caller UUID := (select auth.uid());
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.conversations
    WHERE id = p_conversation_id
      AND (student_1_id = v_caller OR student_2_id = v_caller)
  ) THEN
    RAISE EXCEPTION 'Unauthorized conversation access';
  END IF;

  UPDATE public.messages
  SET read_at = now()
  WHERE conversation_id = p_conversation_id
    AND sender_id <> v_caller
    AND read_at IS NULL;

  UPDATE public.notifications
  SET is_read = TRUE
  WHERE user_id = v_caller
    AND type = 'new_message'
    AND related_entity_id = p_conversation_id
    AND is_read = FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_conversations()
RETURNS TABLE (
  id UUID,
  connection_id UUID,
  connection_status TEXT,
  skill_id UUID,
  skill_title TEXT,
  other_user_id UUID,
  other_profile_id UUID,
  other_full_name TEXT,
  other_avatar_url TEXT,
  other_university TEXT,
  other_department TEXT,
  last_message_text TEXT,
  last_message_sender_id UUID,
  last_message_at TIMESTAMPTZ,
  unread_count BIGINT,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    c.id,
    c.connection_id,
    conn.status AS connection_status,
    conn.skill_id,
    COALESCE(s.title, 'Skill Exchange') AS skill_title,
    CASE WHEN c.student_1_id = (select auth.uid()) THEN c.student_2_id ELSE c.student_1_id END AS other_user_id,
    p.id AS other_profile_id,
    COALESCE(p.full_name, 'Student') AS other_full_name,
    COALESCE(p.avatar_url, '') AS other_avatar_url,
    COALESCE(p.university, '') AS other_university,
    COALESCE(p.department, '') AS other_department,
    lm.message_text AS last_message_text,
    lm.sender_id AS last_message_sender_id,
    c.last_message_at,
    (
      SELECT COUNT(*)
      FROM public.messages m
      WHERE m.conversation_id = c.id
        AND m.sender_id <> (select auth.uid())
        AND m.read_at IS NULL
    ) AS unread_count,
    c.created_at
  FROM public.conversations c
  JOIN public.connections conn ON conn.id = c.connection_id
  LEFT JOIN public.skills s ON s.id = conn.skill_id
  LEFT JOIN public.public_profiles p
    ON p.user_id = (CASE WHEN c.student_1_id = (select auth.uid()) THEN c.student_2_id ELSE c.student_1_id END)
  LEFT JOIN LATERAL (
    SELECT m.message_text, m.sender_id
    FROM public.messages m
    WHERE m.conversation_id = c.id
    ORDER BY m.created_at DESC
    LIMIT 1
  ) lm ON TRUE
  WHERE (c.student_1_id = (select auth.uid()) OR c.student_2_id = (select auth.uid()))
    AND conn.status <> 'removed'
  ORDER BY COALESCE(c.last_message_at, c.created_at) DESC;
$$;

-- ----------------------------------------------------------------------------
-- 9. Community Like & Comment Notification Triggers
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.on_post_like_inserted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_post_owner UUID;
  v_actor_name TEXT;
BEGIN
  SELECT user_id INTO v_post_owner FROM public.posts WHERE id = NEW.post_id;
  SELECT full_name INTO v_actor_name FROM public.public_profiles WHERE user_id = NEW.user_id;

  PERFORM private.create_notification(
    v_post_owner,
    NEW.user_id,
    'post_like',
    'New like on your post',
    COALESCE(v_actor_name, 'Someone') || ' liked your community post.',
    NEW.post_id,
    '/community?post=' || NEW.post_id::text
  );

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_on_post_like_inserted
  AFTER INSERT ON public.post_likes
  FOR EACH ROW EXECUTE FUNCTION public.on_post_like_inserted();

CREATE OR REPLACE FUNCTION public.on_post_comment_inserted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_post_owner UUID;
  v_parent_owner UUID;
  v_actor_name TEXT;
BEGIN
  SELECT user_id INTO v_post_owner FROM public.posts WHERE id = NEW.post_id;
  SELECT full_name INTO v_actor_name FROM public.public_profiles WHERE user_id = NEW.user_id;

  IF NEW.parent_comment_id IS NOT NULL THEN
    SELECT user_id INTO v_parent_owner FROM public.post_comments WHERE id = NEW.parent_comment_id;
    PERFORM private.create_notification(
      v_parent_owner,
      NEW.user_id,
      'comment_reply',
      'New reply to your comment',
      COALESCE(v_actor_name, 'Someone') || ' replied: "' || left(NEW.content, 80) || '"',
      NEW.post_id,
      '/community?post=' || NEW.post_id::text
    );
  END IF;

  IF v_post_owner IS DISTINCT FROM v_parent_owner THEN
    PERFORM private.create_notification(
      v_post_owner,
      NEW.user_id,
      'post_comment',
      'New comment on your post',
      COALESCE(v_actor_name, 'Someone') || ' commented: "' || left(NEW.content, 80) || '"',
      NEW.post_id,
      '/community?post=' || NEW.post_id::text
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_on_post_comment_inserted
  AFTER INSERT ON public.post_comments
  FOR EACH ROW EXECUTE FUNCTION public.on_post_comment_inserted();

-- ----------------------------------------------------------------------------
-- 10. Admin RPCs (Strictly guarded by private.is_admin())
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_get_dashboard_stats()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'total_students', (SELECT COUNT(*) FROM public.profiles WHERE is_demo = FALSE),
    'total_skills', (SELECT COUNT(*) FROM public.skills WHERE status <> 'removed'),
    'active_skills', (SELECT COUNT(*) FROM public.skills WHERE status = 'published'),
    'learning_requests', (SELECT COUNT(*) FROM public.learning_requests),
    'connections', (SELECT COUNT(*) FROM public.connections WHERE status = 'active'),
    'community_posts', (SELECT COUNT(*) FROM public.posts),
    'contact_messages', (SELECT COUNT(*) FROM public.contact_messages),
    'open_reports', (SELECT COUNT(*) FROM public.reports WHERE status = 'pending')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_toggle_suspension(
  p_target_user_id UUID,
  p_suspend BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  IF p_target_user_id = (select auth.uid()) THEN
    RAISE EXCEPTION 'Administrators cannot suspend their own account';
  END IF;

  UPDATE public.profiles
  SET is_suspended = p_suspend
  WHERE user_id = p_target_user_id;
END;
$$;
