import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";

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

  const { email } = parsed.data;
  const supabase = createSupabaseServiceRoleClient();
  const twentyFourHoursAgo = new Date(
    Date.now() - 24 * 60 * 60 * 1000
  ).toISOString();

  const { data: existing, error: selectError } = await supabase
    .schema("royalist")
    .from("waitlist_signups")
    .select("id")
    .eq("email", email)
    .gt("created_at", twentyFourHoursAgo)
    .limit(1);

  if (selectError) {
    return NextResponse.json({ ok: false, error: SERVER_ERROR }, { status: 500 });
  }

  if (existing && existing.length > 0) {
    return NextResponse.json({ ok: true, status: "already_on_list" });
  }

  const { error: insertError } = await supabase
    .schema("royalist")
    .from("waitlist_signups")
    .insert({ email, source: "attorneys_page" });

  if (insertError) {
    return NextResponse.json({ ok: false, error: SERVER_ERROR }, { status: 500 });
  }

  return NextResponse.json({ ok: true, status: "added" });
}
