import { cert, getApps, initializeApp, type App } from "firebase-admin/app";

/**
 * Firebase Admin on the server, from the service-account JSON in the
 * FIREBASE_SERVICE_ACCOUNT environment variable (set in Vercel, never committed).
 * Null when it isn't set, so features that need it switch off instead of crashing.
 */
export function adminApp(): App | null {
  if (getApps().length) return getApps()[0]!;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw) as { project_id: string; client_email: string; private_key: string };
    return initializeApp({
      credential: cert({
        projectId: sa.project_id,
        clientEmail: sa.client_email,
        // Env editors sometimes keep the key's newlines escaped.
        privateKey: sa.private_key.replace(/\\n/g, "\n"),
      }),
    });
  } catch (e) {
    console.error("FIREBASE_SERVICE_ACCOUNT is not valid JSON", e);
    return null;
  }
}
