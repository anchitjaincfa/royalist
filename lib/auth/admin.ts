import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Returns the signed-in user if (and only if) they are seeded in
 * royalist.app_admins, else null. This is the server-side gate every /ops
 * page and API route must call before touching case/agent-run data — it
 * does not rely on RLS alone (defense in depth per the plan's auth design).
 */
export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: adminRow } = await supabase
    .schema("royalist")
    .from("app_admins")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!adminRow) return null;
  return user;
}
