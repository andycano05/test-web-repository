import { jsonResult } from "@/lib/api-result";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";

  if (!clientId) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "NEXT_PUBLIC_GOOGLE_CLIENT_ID is missing",
    });
  }

  const looksValid = clientId.endsWith(".apps.googleusercontent.com");

  return jsonResult({
    ok: looksValid,
    status: looksValid ? "pass" : "warn",
    message: looksValid
      ? "Google client id format looks valid"
      : "Google client id present but unexpected format",
    detail: clientId.replace(/^(.{8}).+(.{10})$/, "$1…$2"),
  });
}
