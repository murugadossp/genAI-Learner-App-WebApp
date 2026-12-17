import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  cookieDomainForHost,
  corsHeaders,
} from "../../../../src/lib/authConfig";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(req.headers.get("origin")),
  });
}

export function POST(req: NextRequest) {
  const headers = {
    ...corsHeaders(req.headers.get("origin")),
    "Cache-Control": "no-store",
  };

  const res = NextResponse.json({ ok: true }, { status: 200, headers });

  const isSecure =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";
  const secureAttr = isSecure ? "; Secure" : "";

  // Clear host-only cookie
  res.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secureAttr}`,
  );

  // Clear cross-subdomain cookie on .genprimer.com
  const domain = cookieDomainForHost(req.headers.get("host"));
  if (domain) {
    res.headers.append(
      "Set-Cookie",
      `${SESSION_COOKIE_NAME}=; Path=/; Domain=${domain}; Max-Age=0; HttpOnly; SameSite=Lax; Secure`,
    );
  }

  return res;
}
