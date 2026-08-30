import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Name of the honeypot field submitted by the waitlist form. Must match
 * app/attorneys/_lib/waitlist-form.tsx. Real visitors never fill this in;
 * a non-empty value marks the request as bot traffic.
 */
const HONEYPOT_FIELD = "middle_name";

const waitlistSchema = z.object({
  email: z.email(),
  consent: z.literal(true),
});

const GENERIC_ERROR =
  "Please enter a valid email address and accept the consent checkbox.";
const SERVER_ERROR = "Something went wrong. Please try again.";

/** Successful, honeypot-tripped response — looks identical to a real signup. */
function honeypotOkResponse() {
  return NextResponse.json({ ok: true, status: "added" });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: GENERIC_ERROR },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { ok: false, error: GENERIC_ERROR },
      { status: 400 }
    );
  }

  // Honeypot check first, and independent of the rest of the body's shape:
  // a bot that fills every field (including garbage in `email`) should
  // still get a normal-looking success response, never a validation error.
  const honeypotValue = (body as Record<string, unknown>)[HONEYPOT_FIELD];
  if (typeof honeypotValue === "string" && honeypotValue.trim().length > 0) {
    return honeypotOkResponse();
  }

  const parsed = waitlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: GENERIC_ERROR },
      { status: 400 }
    );
  }

  const { email, consent } = parsed.data;

  // No service-role key is configured in this deployment. The
  // royalist.submit_waitlist_signup RPC (SECURITY DEFINER) does the
  // honeypot/consent/email validation, 24h de-dup, and insert entirely
  // inside Postgres, so the plain anon-key client is sufficient and safe —
  // anon has no direct INSERT grant on waitlist_signups at all.
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.schema("royalist").rpc(
    "submit_waitlist_signup",
    { p_email: email, p_consent: consent, p_honeypot: "" }
  );

  if (error) {
    return NextResponse.json({ ok: false, error: SERVER_ERROR }, { status: 500 });
  }

  const result = data as { ok: boolean; status?: string; error?: string };

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: GENERIC_ERROR },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, status: result.status ?? "added" });
}
