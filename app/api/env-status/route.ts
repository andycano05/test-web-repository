import { ENV_KEYS, maskValue } from "@/lib/env-keys";
import { existsSync } from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isSet(key: string): boolean {
  return Boolean(process.env[key]?.trim());
}

function firebaseAdminConfigured(): boolean {
  if (isSet("FIREBASE_SERVICE_ACCOUNT_JSON")) return true;
  if (isSet("FIREBASE_CLIENT_EMAIL") && isSet("FIREBASE_PRIVATE_KEY")) return true;
  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim();
  if (!keyPath) return false;
  const resolved = path.isAbsolute(keyPath)
    ? keyPath
    : path.resolve(process.cwd(), keyPath);
  return existsSync(resolved);
}

export async function GET() {
  const keys = ENV_KEYS.map((def) => {
    const value = process.env[def.key]?.trim() || "";
    let present = Boolean(value);

    if (def.key === "FIREBASE_SERVICE_ACCOUNT_PATH") {
      present = firebaseAdminConfigured();
    }

    return {
      key: def.key,
      group: def.group,
      required: def.required,
      secret: def.secret,
      description: def.description,
      present,
      preview: present && !def.secret ? maskValue(value) : present ? "set" : "missing",
    };
  });

  const requiredMissing = keys.filter((k) => k.required && !k.present);
  const optionalMissing = keys.filter((k) => !k.required && !k.present);
  const adminOk = firebaseAdminConfigured();

  return Response.json({
    ok: requiredMissing.length === 0 && adminOk,
    node: process.version,
    cwd: process.cwd(),
    adminConfigured: adminOk,
    summary: {
      total: keys.length,
      present: keys.filter((k) => k.present).length,
      requiredMissing: requiredMissing.map((k) => k.key),
      optionalMissing: optionalMissing.map((k) => k.key),
    },
    keys,
  });
}
