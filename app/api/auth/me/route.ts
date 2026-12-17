import { NextResponse, type NextRequest } from "next/server";
import { corsHeaders } from "../../../../src/lib/authConfig";
import {
  getSessionUserFromRequest,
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

export async function GET(req: NextRequest) {
  const headers = {
    ...corsHeaders(req.headers.get("origin")),
    "Cache-Control": "no-store",
  };

  const authConfigured = isServerAuthConfigured();
  if (!authConfigured) {
    return NextResponse.json(
      { user: null, authConfigured: false },
      { status: 200, headers },
    );
  }

  const user = await getSessionUserFromRequest(req);
  return NextResponse.json(
    { user, authConfigured: true },
    { status: 200, headers },
  );
}
