
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const requestedNext = searchParams.get("next");
  const next =
    requestedNext?.startsWith("/") && !requestedNext.startsWith("//")
      ? requestedNext
      : "/reset-password";

  const redirectToLogin = (reason: string) =>
    NextResponse.redirect(
      new URL(
        `/masuk?error=reset-link-invalid&reason=${reason}`,
        origin
      )
    );

  if (searchParams.has("error")) {
    return redirectToLogin("supabase-rejected-link");
  }

  try {
    const supabase = await createSupabaseServerClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        return redirectToLogin("code-exchange-failed");
      }
    } else if (tokenHash && type === "recovery") {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: "recovery",
      });

      if (error) {
        return redirectToLogin("token-verification-failed");
      }
    } else {
      return redirectToLogin("missing-token");
    }

    return NextResponse.redirect(new URL(next, origin));
  } catch {
    return redirectToLogin("callback-exception");
  }
}
