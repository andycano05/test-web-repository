import { jsonResult } from "@/lib/api-result";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "BREVO_API_KEY is missing",
    });
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/account", {
      headers: {
        "api-key": apiKey,
        accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const body = await response.text();
      return jsonResult({
        ok: false,
        status: "fail",
        message: `Brevo rejected the key (HTTP ${response.status})`,
        detail: body.slice(0, 240),
      });
    }

    const data = (await response.json()) as {
      email?: string;
      companyName?: string;
      plan?: Array<{ type?: string }>;
    };

    const sender = process.env.BREVO_SENDER_EMAIL?.trim();
    const senderNote = sender ? ` · BREVO_SENDER_EMAIL=${sender}` : " · BREVO_SENDER_EMAIL missing";

    return jsonResult({
      ok: true,
      status: sender ? "pass" : "warn",
      message: "Brevo API key works",
      detail: `account=${data.email || data.companyName || "ok"}${senderNote}`,
    });
  } catch (error) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "Brevo request failed",
      detail: (error as Error).message,
    });
  }
}
