import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2.93.3";
import { notifyOwner } from "npm:@lovable.dev/email-js@0.12.0";
import { z } from "npm:zod@3.25.76";

const BodySchema = z.object({ profileId: z.string().uuid() });
const MAX_PROFILE_AGE_MS = 15 * 60 * 1000;
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    let input: unknown;
    try {
      input = await req.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const parsed = BodySchema.safeParse(input);
    if (!parsed.success) {
      return json({ error: parsed.error.flatten().fieldErrors }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!supabaseUrl || !serviceRoleKey || !lovableApiKey) {
      console.error("notify-new-scout: required environment is not configured");
      return json({ error: "Notification service is not configured" }, 500);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // The public trigger sends only an ID. Look up every detail server-side and
    // accept only freshly created profiles so callers cannot send arbitrary email.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, name, team_number, created_at")
      .eq("id", parsed.data.profileId)
      .single();

    if (profileError || !profile) return json({ error: "Profile not found" }, 404);

    const profileAge = Date.now() - new Date(profile.created_at).getTime();
    if (profileAge > MAX_PROFILE_AGE_MS || profileAge < -MAX_CLOCK_SKEW_MS) {
      return json({ error: "Profile is not new" }, 409);
    }

    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(profile.id);
    const email = userData.user?.email;
    if (userError || !email) return json({ error: "Scout email not found" }, 404);

    const name = profile.name.replace(/\s+/g, " ").trim() || "Not provided";
    const team = profile.team_number ? `#${profile.team_number}` : "Not provided";
    const result = await notifyOwner(
      {
        subject: "New Apex Scout signup",
        text: [
          "A new scout created an Apex Scout profile.",
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          `Team: ${team}`,
          "Status: Pending approval",
          "",
          "Review sign-ups in Apex Scout:",
          "https://scout.vcs-robotics.com/admin",
        ].join("\n"),
        replyTo: email,
      },
      {
        apiKey: lovableApiKey,
        idempotencyKey: `new-scout-${profile.id}`,
      },
    );

    // This project has no owner-email event log; this is the delivery receipt.
    console.log("owner notification", JSON.stringify(result));
    return json({ success: true, notificationSent: result.sent });
  } catch (error) {
    console.error("notify-new-scout error", error);
    return json({ error: "Unable to process new-scout notification" }, 500);
  }
});
