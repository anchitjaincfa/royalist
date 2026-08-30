import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Anon-key client for use in Server Components / Route Handlers, bound to
 * the visitor's cookies. Subject to RLS. This is the ONLY Supabase client
 * used anywhere in this app: public reads go through the SECURITY DEFINER
 * RPCs (search_royalty_records, list_demo_attorneys,
 * submit_waitlist_signup), and owner-authenticated reads/writes on /ops
 * pages are covered by the `owner_full_access` RLS policies scoped to
 * `auth.uid() in (select id from royalist.app_admins)` — since
 * `requireAdmin()` (lib/auth/admin.ts) already confirms the caller is the
 * seeded admin before any /ops page touches data, their own authenticated
 * session has everything it needs via RLS.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component with no response to write to;
            // the middleware-based session refresh covers this case.
          }
        },
      },
    }
  );
}

/**
 * NOT CONFIGURED IN THIS DEPLOYMENT — SUPABASE_SERVICE_ROLE_KEY is not set,
 * so calling this will fail auth at runtime. It's kept only as a documented
 * shape for a future deployment that does provision the secret; every
 * current call site in this app uses createSupabaseServerClient() +
 * RLS/RPCs instead (see above), specifically so nothing depends on this.
 * Do not wire new code to this function unless the env var actually exists.
 */
export function createSupabaseServiceRoleClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not configured in this deployment. " +
        "Use createSupabaseServerClient() + RLS/RPCs instead."
    );
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  );
}
