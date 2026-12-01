-- ============================================================================
-- SkillSwap Campus — Migration 0003: Row Level Security (RLS) & Realtime
-- Optimized with (select auth.uid()) initplan caching & least-privilege grants
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. profiles (Private PII protected)
-- ----------------------------------------------------------------------------
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND is_demo = FALSE
    AND is_suspended = FALSE
  );

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (((select auth.uid()) = user_id AND is_demo = FALSE) OR (select private.is_admin()))
  WITH CHECK (((select auth.uid()) = user_id AND is_demo = FALSE) OR (select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 2. public_profiles (Safe non-PII profile directory)
-- ----------------------------------------------------------------------------
CREATE POLICY "public_profiles_select_active"
  ON public.public_profiles FOR SELECT
  TO anon, authenticated
  USING (
    is_suspended = FALSE
    OR (select auth.uid()) = user_id
    OR (select private.is_admin())
  );

-- ----------------------------------------------------------------------------
-- 3. user_roles (Read own or admin; mutate admin only)
-- ----------------------------------------------------------------------------
CREATE POLICY "user_roles_select_own_or_admin"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

CREATE POLICY "user_roles_admin_insert"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "user_roles_admin_update"
  ON public.user_roles FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "user_roles_admin_delete"
  ON public.user_roles FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 4. skill_categories
-- ----------------------------------------------------------------------------
CREATE POLICY "skill_categories_select_all"
  ON public.skill_categories FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "skill_categories_admin_insert"
  ON public.skill_categories FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "skill_categories_admin_update"
  ON public.skill_categories FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "skill_categories_admin_delete"
  ON public.skill_categories FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 5. skills
-- ----------------------------------------------------------------------------
CREATE POLICY "skills_select_published_own_or_admin"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (
    (
      status = 'published'
      AND EXISTS (
        SELECT 1 FROM public.public_profiles p
        WHERE p.id = skills.profile_id
          AND p.is_suspended = FALSE
      )
    )
    OR (select auth.uid()) = user_id
    OR (select private.is_admin())
  );

CREATE POLICY "skills_insert_owner"
  ON public.skills FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select private.is_not_suspended())
    AND status IN ('draft', 'published', 'unpublished')
  );

CREATE POLICY "skills_update_owner_or_admin"
  ON public.skills FOR UPDATE
  TO authenticated
  USING (
    ((select auth.uid()) = user_id AND (select private.is_not_suspended()) AND status <> 'removed')
    OR (select private.is_admin())
  )
  WITH CHECK (
    ((select auth.uid()) = user_id AND status IN ('draft', 'published', 'unpublished'))
    OR (select private.is_admin())
  );

CREATE POLICY "skills_delete_owner_or_admin"
  ON public.skills FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 6. learning_skills
-- ----------------------------------------------------------------------------
CREATE POLICY "learning_skills_select_active"
  ON public.learning_skills FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.public_profiles p
      WHERE p.user_id = learning_skills.user_id
        AND p.is_suspended = FALSE
    )
    OR (select auth.uid()) = user_id
    OR (select private.is_admin())
  );

CREATE POLICY "learning_skills_insert_own"
  ON public.learning_skills FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND (select private.is_not_suspended()));

CREATE POLICY "learning_skills_update_own"
  ON public.learning_skills FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id AND (select private.is_not_suspended()))
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "learning_skills_delete_own"
  ON public.learning_skills FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 7. learning_requests (Created/transitioned via verified RPCs)
-- ----------------------------------------------------------------------------
CREATE POLICY "learning_requests_select_participants_or_admin"
  ON public.learning_requests FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = learner_id
    OR (select auth.uid()) = teacher_id
    OR (select private.is_admin())
  );

CREATE POLICY "learning_requests_insert_learner"
  ON public.learning_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = learner_id
    AND learner_id <> teacher_id
    AND status = 'pending'
    AND (select private.is_not_suspended())
  );

CREATE POLICY "learning_requests_admin_update"
  ON public.learning_requests FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 8. connections (Managed through secure RPCs)
-- ----------------------------------------------------------------------------
CREATE POLICY "connections_select_participants_or_admin"
  ON public.connections FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_a
    OR (select auth.uid()) = user_b
    OR (select private.is_admin())
  );

CREATE POLICY "connections_admin_insert"
  ON public.connections FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "connections_admin_update"
  ON public.connections FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "connections_admin_delete"
  ON public.connections FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 9. sessions
-- ----------------------------------------------------------------------------
CREATE POLICY "sessions_select_participants_or_admin"
  ON public.sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.connections c
      WHERE c.id = sessions.connection_id
        AND c.status <> 'removed'
        AND (c.user_a = (select auth.uid()) OR c.user_b = (select auth.uid()))
    )
    OR (select private.is_admin())
  );

CREATE POLICY "sessions_insert_participant"
  ON public.sessions FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = created_by
    AND (select private.is_not_suspended())
    AND EXISTS (
      SELECT 1 FROM public.connections c
      WHERE c.id = sessions.connection_id
        AND c.status = 'active'
        AND (c.user_a = (select auth.uid()) OR c.user_b = (select auth.uid()))
    )
  );

CREATE POLICY "sessions_update_participant"
  ON public.sessions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.connections c
      WHERE c.id = sessions.connection_id
        AND c.status <> 'removed'
        AND (c.user_a = (select auth.uid()) OR c.user_b = (select auth.uid()))
    )
    OR (select private.is_admin())
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.connections c
      WHERE c.id = sessions.connection_id
        AND c.status <> 'removed'
        AND (c.user_a = (select auth.uid()) OR c.user_b = (select auth.uid()))
    )
    OR (select private.is_admin())
  );

CREATE POLICY "sessions_delete_creator_or_admin"
  ON public.sessions FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = created_by OR (select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 10. conversations & 11. messages (Strictly participant-scoped)
-- ----------------------------------------------------------------------------
CREATE POLICY "conversations_select_participants"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    ((select auth.uid()) = student_1_id OR (select auth.uid()) = student_2_id)
    AND EXISTS (
      SELECT 1 FROM public.connections conn
      WHERE conn.id = conversations.connection_id
        AND conn.status <> 'removed'
    )
  );

CREATE POLICY "messages_select_participants"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.conversations c
      JOIN public.connections conn ON conn.id = c.connection_id
      WHERE c.id = messages.conversation_id
        AND conn.status <> 'removed'
        AND (c.student_1_id = (select auth.uid()) OR c.student_2_id = (select auth.uid()))
    )
  );

CREATE POLICY "messages_insert_authenticated_participant"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = sender_id
    AND (select private.is_not_suspended())
    AND EXISTS (
      SELECT 1
      FROM public.conversations c
      JOIN public.connections conn ON conn.id = c.connection_id
      WHERE c.id = messages.conversation_id
        AND conn.status = 'active'
        AND (c.student_1_id = (select auth.uid()) OR c.student_2_id = (select auth.uid()))
    )
  );

-- ----------------------------------------------------------------------------
-- 12. posts, 13. post_likes, 14. post_comments
-- ----------------------------------------------------------------------------
CREATE POLICY "posts_select_active"
  ON public.posts FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.public_profiles p
      WHERE p.id = posts.profile_id
        AND p.is_suspended = FALSE
    )
    OR (select auth.uid()) = user_id
    OR (select private.is_admin())
  );

CREATE POLICY "posts_insert_own"
  ON public.posts FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND (select private.is_not_suspended()));

CREATE POLICY "posts_update_own"
  ON public.posts FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id AND (select private.is_not_suspended()))
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "posts_delete_own_or_admin"
  ON public.posts FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

CREATE POLICY "post_likes_select_all"
  ON public.post_likes FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "post_likes_insert_own"
  ON public.post_likes FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND (select private.is_not_suspended()));

CREATE POLICY "post_likes_delete_own_or_admin"
  ON public.post_likes FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

CREATE POLICY "post_comments_select_active"
  ON public.post_comments FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.public_profiles p
      WHERE p.id = post_comments.profile_id
        AND p.is_suspended = FALSE
    )
    OR (select auth.uid()) = user_id
    OR (select private.is_admin())
  );

CREATE POLICY "post_comments_insert_own"
  ON public.post_comments FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND (select private.is_not_suspended()));

CREATE POLICY "post_comments_update_own"
  ON public.post_comments FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id AND (select private.is_not_suspended()))
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "post_comments_delete_own_or_admin"
  ON public.post_comments FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 15. notifications
-- ----------------------------------------------------------------------------
CREATE POLICY "notifications_select_own"
  ON public.notifications FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "notifications_update_own"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "notifications_delete_own"
  ON public.notifications FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 16. contact_messages
-- ----------------------------------------------------------------------------
CREATE POLICY "contact_messages_insert_public"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'open' AND admin_notes = '');

CREATE POLICY "contact_messages_admin_select"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING ((select private.is_admin()));

CREATE POLICY "contact_messages_admin_update"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "contact_messages_admin_delete"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 17. reports
-- ----------------------------------------------------------------------------
CREATE POLICY "reports_insert_authenticated"
  ON public.reports FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = reporter_id
    AND status = 'pending'
    AND (select private.is_not_suspended())
  );

CREATE POLICY "reports_select_own_or_admin"
  ON public.reports FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = reporter_id OR (select private.is_admin()));

CREATE POLICY "reports_admin_update"
  ON public.reports FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "reports_admin_delete"
  ON public.reports FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 18. Supabase Realtime Publication
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$$;
