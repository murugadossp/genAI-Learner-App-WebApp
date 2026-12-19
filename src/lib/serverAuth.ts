import {
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import type { NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  type SessionUser,
} from "./authConfig";

type RawServiceAccount = {
  project_id?: string;
  projectId?: string;
  client_email?: string;
  clientEmail?: string;
  private_key?: string;
  privateKey?: string;
};

function normalizePrivateKey(key: string): string {
  return key.replace(/\\n/g, "\n");
}

function loadServiceAccount(): ServiceAccount | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as RawServiceAccount;
      const projectId = parsed.projectId ?? parsed.project_id;
      const clientEmail = parsed.clientEmail ?? parsed.client_email;
      const privateKey = parsed.privateKey ?? parsed.private_key;
      if (projectId && clientEmail && privateKey) {
        return {
          projectId,
          clientEmail,
          privateKey: normalizePrivateKey(privateKey),
        };
      }
    } catch {
      return null;
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey: normalizePrivateKey(privateKey),
    };
  }

  return null;
}

export function isServerAuthConfigured(): boolean {
  return loadServiceAccount() !== null;
}

function getAdminApp(): App | null {
  const existing = getApps();
  if (existing.length > 0) {
    return existing[0] ?? null;
  }

  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) {
    return null;
  }

  return initializeApp({
    credential: cert(serviceAccount),
    projectId: serviceAccount.projectId,
  });
}

export async function resolveIsAdminServer(
  uid: string,
  email: string | null,
  claims: Record<string, unknown>,
  app: App,
): Promise<boolean> {
  if (claims.admin === true || claims.role === "admin") {
    return true;
  }

  try {
    const snap = await getFirestore(app).collection("users").doc(uid).get();
    if (snap.exists && snap.data()?.role === "admin") {
      return true;
    }
  } catch {
    // Fall through to env allowlist check if Firestore lookup fails.
  }

  const normalizedEmail = email?.trim().toLowerCase();
  if (normalizedEmail) {
    const allowlist = (process.env.ANALYTICS_ADMIN_EMAILS ?? "")
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean);
    if (allowlist.includes(normalizedEmail)) {
      return true;
    }
  }

  return false;
}

export async function createSessionCookieServer(
  idToken: string,
): Promise<{ sessionCookie: string; user: SessionUser }> {
  const app = getAdminApp();
  if (!app) {
    throw new Error("Firebase Admin auth is not configured");
  }

  const auth = getAuth(app);
  const decoded = await auth.verifyIdToken(idToken, true);
  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
  });

  const user: SessionUser = {
    uid: decoded.uid,
    email: decoded.email ?? null,
    name: typeof decoded.name === "string" ? decoded.name : null,
    picture: typeof decoded.picture === "string" ? decoded.picture : null,
  };

  try {
    const db = getFirestore(app);
    await db.collection("users").doc(decoded.uid).set(
      {
        uid: decoded.uid,
        email: user.email,
        name: user.name,
        picture: user.picture,
        lastSeenAt: FieldValue.serverTimestamp(),
        lastApp: "academy",
      },
      { merge: true },
    );
  } catch (err) {
    console.warn("Unable to upsert user profile in Firestore:", err);
  }

  user.isAdmin = await resolveIsAdminServer(
    decoded.uid,
    user.email,
    decoded,
    app,
  );

  return { sessionCookie, user };
}

export async function verifySessionCookieServer(
  cookie: string,
): Promise<SessionUser | null> {
  if (!cookie) return null;
  const app = getAdminApp();
  if (!app) return null;

  try {
    const decoded = await getAuth(app).verifySessionCookie(cookie, true);
    const email = decoded.email ?? null;
    const isAdmin = await resolveIsAdminServer(
      decoded.uid,
      email,
      decoded,
      app,
    );
    return {
      uid: decoded.uid,
      email,
      name: typeof decoded.name === "string" ? decoded.name : null,
      picture: typeof decoded.picture === "string" ? decoded.picture : null,
      isAdmin,
    };
  } catch {
    return null;
  }
}

export async function getSessionUserFromRequest(
  req: NextRequest,
): Promise<SessionUser | null> {
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!cookie) return null;
  return verifySessionCookieServer(cookie);
}
