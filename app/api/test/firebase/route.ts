import { jsonResult } from "@/lib/api-result";
import { initializeApp, getApps, deleteApp } from "firebase/app";
import { getAuth } from "firebase/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim(),
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim(),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim(),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim(),
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim(),
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim(),
  };

  const missing = Object.entries(config)
    .filter(([, v]) => !v)
    .map(([k]) => k);

  if (missing.length) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "Missing Firebase client env vars",
      detail: missing.join(", "),
    });
  }

  let app;
  try {
    // Use a disposable named app so we do not clash with other initializations.
    app = initializeApp(config, `env-check-${Date.now()}`);
    const auth = getAuth(app);
    return jsonResult({
      ok: true,
      status: "pass",
      message: "Firebase JS SDK initialized",
      detail: `project=${config.projectId} · authDomain=${config.authDomain} · authReady=${Boolean(auth)}`,
    });
  } catch (error) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "Firebase init failed",
      detail: (error as Error).message,
    });
  } finally {
    if (app) {
      try {
        await deleteApp(app);
      } catch {
        // ignore cleanup errors
      }
    }
    // Clear any default leftover apps created elsewhere in this process.
    for (const existing of getApps()) {
      if (existing.name.startsWith("env-check-")) {
        try {
          await deleteApp(existing);
        } catch {
          // ignore
        }
      }
    }
  }
}
