import { jsonResult } from "@/lib/api-result";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const apiKey = process.env.REVENUECAT_SECRET_API_KEY?.trim();
  if (!apiKey) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "REVENUECAT_SECRET_API_KEY is missing",
    });
  }

  try {
    const response = await fetch("https://api.revenuecat.com/v2/projects", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const body = await response.text();
      return jsonResult({
        ok: false,
        status: "fail",
        message: `RevenueCat rejected the key (HTTP ${response.status})`,
        detail: body.slice(0, 240),
      });
    }

    const data = (await response.json()) as {
      items?: Array<{ id?: string; name?: string }>;
    };
    const count = data.items?.length ?? 0;
    const first = data.items?.[0]?.name || data.items?.[0]?.id;

    return jsonResult({
      ok: true,
      status: "pass",
      message: "RevenueCat secret key works",
      detail: first ? `projects=${count} · first=${first}` : `projects=${count}`,
    });
  } catch (error) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "RevenueCat request failed",
      detail: (error as Error).message,
    });
  }
}
