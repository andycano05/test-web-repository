import { jsonResult } from "@/lib/api-result";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "DEEPSEEK_API_KEY is missing",
    });
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/models", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const body = await response.text();
      return jsonResult({
        ok: false,
        status: "fail",
        message: `DeepSeek rejected the key (HTTP ${response.status})`,
        detail: body.slice(0, 240),
      });
    }

    const data = (await response.json()) as { data?: Array<{ id?: string }> };
    const models = (data.data || []).map((m) => m.id).filter(Boolean).slice(0, 5);

    return jsonResult({
      ok: true,
      status: "pass",
      message: "DeepSeek API key works",
      detail: models.length ? `models: ${models.join(", ")}` : "models endpoint OK",
    });
  } catch (error) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "DeepSeek request failed",
      detail: (error as Error).message,
    });
  }
}
