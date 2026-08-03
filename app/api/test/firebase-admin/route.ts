import { jsonResult } from "@/lib/api-result";
import { existsSync, readFileSync } from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function loadCredential() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    return { type: "json" as const, credential: JSON.parse(rawJson) };
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim()?.replace(/\\n/g, "\n");
  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();

  if (clientEmail && privateKey && projectId) {
    return {
      type: "fields" as const,
      credential: { clientEmail, privateKey, projectId },
    };
  }

  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim();
  if (!keyPath) {
    return null;
  }

  const resolved = path.isAbsolute(keyPath)
    ? keyPath
    : path.resolve(process.cwd(), keyPath);

  if (!existsSync(resolved)) {
    throw new Error(`Service account file not found: ${resolved}`);
  }

  return {
    type: "path" as const,
    path: resolved,
    credential: JSON.parse(readFileSync(resolved, "utf8")),
  };
}

export async function POST() {
  try {
    const loaded = loadCredential();
    if (!loaded) {
      return jsonResult({
        ok: false,
        status: "fail",
        message: "Firebase Admin credentials not configured",
        detail:
          "Set FIREBASE_SERVICE_ACCOUNT_PATH, FIREBASE_SERVICE_ACCOUNT_JSON, or FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY",
      });
    }

    const admin = await import("firebase-admin");

    const appName = `env-check-admin-${Date.now()}`;
    let app;

    if (loaded.type === "fields") {
      app = admin.initializeApp(
        {
          credential: admin.credential.cert({
            projectId: loaded.credential.projectId,
            clientEmail: loaded.credential.clientEmail,
            privateKey: loaded.credential.privateKey,
          }),
        },
        appName
      );
    } else {
      app = admin.initializeApp(
        {
          credential: admin.credential.cert(loaded.credential),
        },
        appName
      );
    }

    try {
      const list = await admin.auth(app).listUsers(1);
      const projectId =
        loaded.type === "fields"
          ? loaded.credential.projectId
          : loaded.credential.project_id;

      return jsonResult({
        ok: true,
        status: "pass",
        message: "Firebase Admin authenticated",
        detail: `project=${projectId} · source=${loaded.type}${
          loaded.type === "path" ? ` (${loaded.path})` : ""
        } · sampleUsers=${list.users.length}`,
      });
    } finally {
      await app.delete();
    }
  } catch (error) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "Firebase Admin probe failed",
      detail: (error as Error).message,
    });
  }
}
