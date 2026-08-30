import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Anon-key client for use in Server Components / Route Handlers, bound to
 * the visitor's cookies. Subject to RLS — for this app that means it can
 * call the public SECURITY DEFINER RPCs (search_royalty_records,
 * list_demo_attorneys) and, if the visitor is signed in as the owner, read
 * whatever `owner_full_access` RLS policies allow.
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
 * Service-role client for trusted server-only code paths (e.g. the
 * waitlist API route's rate-limited insert). NEVER import this from a
 * Client Component or expose SUPABASE_SERVICE_ROLE_KEY to the browser.
 * This bypasses RLS by design — callers are responsible for their own
 * authorization checks before using it.
 */
export function createSupabaseServiceRoleClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
