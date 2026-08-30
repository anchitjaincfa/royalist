import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  email: z.string(),
  consent: z.boolean(),
  // honeypot field — real visitors never fill this in
  middle_name: z.string().optional().default(""),
});

/**
 * No SUPABASE_SERVICE_ROLE_KEY is configured in this deployment, so this
 * route never uses a service-role client. Instead it calls the
 * `royalist.submit_waitlist_signup` SECURITY DEFINER RPC over the regular
 * anon-key client — the RPC does the honeypot check, email validation, and
 * 24h de-dup inside Postgres, and is the only way to write to
 * `waitlist_signups` (anon has no direct INSERT grant on that table).
 */
export async function POST(request: Request) {
  let parsed;
  try {
    parsed = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.schema("royalist").rpc("submit_waitlist_signup", {
    p_email: parsed.email,
    p_consent: parsed.consent,
    p_honeypot: parsed.middle_name,
  });

  if (error) {
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }

  if (data && data.ok === false) {
    return NextResponse.json(data, { status: 400 });
  }

  return NextResponse.json(data ?? { ok: true, status: "added" });
}
