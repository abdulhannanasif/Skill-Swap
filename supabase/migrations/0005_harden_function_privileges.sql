-- ============================================================================
-- SkillSwap Campus — Migration 0005: Harden Function Execute Privileges
-- Restricts trigger functions from Data API RPC calls and revokes anon RPC access
-- ============================================================================

-- 1. Revoke direct Data API RPC execution on internal trigger functions
REVOKE ALL ON FUNCTION public.sync_public_profile() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.attach_owner_profile_id() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.on_message_inserted() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.on_post_like_inserted() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.on_post_comment_inserted() FROM PUBLIC, anon, authenticated;

-- 2. Switch get_my_conversations to SECURITY INVOKER (enforces table RLS directly)
ALTER FUNCTION public.get_my_conversations() SECURITY INVOKER;

-- 3. Restrict client workflow RPCs strictly to authenticated users (never anon)
REVOKE ALL ON FUNCTION public.create_learning_request(BIGINT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_learning_request(BIGINT, TEXT, TEXT, TEXT, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.respond_to_learning_request(BIGINT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.respond_to_learning_request(BIGINT, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.remove_connection(BIGINT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_connection(BIGINT) TO authenticated;

REVOKE ALL ON FUNCTION public.mark_conversation_read(BIGINT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_conversation_read(BIGINT) TO authenticated;

REVOKE ALL ON FUNCTION public.get_my_conversations() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_conversations() TO authenticated;

REVOKE ALL ON FUNCTION public.admin_get_dashboard_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_dashboard_stats() TO authenticated;

REVOKE ALL ON FUNCTION public.admin_toggle_suspension(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_toggle_suspension(UUID, BOOLEAN) TO authenticated;
