import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  cookieDomainForHost,
  corsHeaders,
} from "../../../../src/lib/authConfig";
import {
  createSessionCookieServer,
  isServerAuthConfigured,
} from "../../../../src/lib/serverAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(req.headers.get("origin")),
  });
}

export async function POST(req: NextRequest) {
  const headers = {
    ...corsHeaders(req.headers.get("origin")),
    "Cache-Control": "no-store",
  };

  if (!isServerAuthConfigured()) {
    return NextResponse.json(
      { error: "Auth is not configured on the server" },
      { status: 503, headers },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers },
    );
  }

  const idToken =
    typeof body === "object" &&
    body !== null &&
    "idToken" in body &&
    typeof (body as { idToken: unknown }).idToken === "string"
      ? (body as { idToken: string }).idToken.trim()
      : "";

  if (!idToken) {
    return NextResponse.json(
      { error: "Missing idToken" },
      { status: 400, headers },
    );
  }

  try {
    const { sessionCookie, user } = await createSessionCookieServer(idToken);
    const domain = cookieDomainForHost(req.headers.get("host"));
    const isSecure =
      Boolean(domain) ||
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    const res = NextResponse.json({ user }, { status: 200, headers });
    res.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
      ...(domain ? { domain } : {}),
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired ID token" },
      { status: 401, headers },
    );
  }
}
