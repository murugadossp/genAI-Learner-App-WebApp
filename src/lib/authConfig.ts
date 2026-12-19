export const SESSION_COOKIE_NAME = "gp_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

export const ALLOWED_CORS_ORIGINS: readonly string[] = [
  "https://genprimer.com",
  "https://www.genprimer.com",
  "https://academy.genprimer.com",
  "https://quiz.genprimer.com",
];

export type SessionUser = {
  uid: string;
  email: string | null;
  name: string | null;
  picture: string | null;
  isAdmin?: boolean;
};

export function cookieDomainForHost(host: string | null): string | undefined {
  if (!host) return undefined;
  const hostname = host.split(":")[0]?.toLowerCase().trim();
  if (!hostname) return undefined;
  if (hostname === "genprimer.com" || hostname.endsWith(".genprimer.com")) {
    return ".genprimer.com";
  }
  return undefined;
}

export function corsHeaders(origin: string | null): Record<string, string> {
  if (origin && ALLOWED_CORS_ORIGINS.includes(origin)) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      Vary: "Origin",
    };
  }
  return { Vary: "Origin" };
}
