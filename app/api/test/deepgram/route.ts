import { jsonResult } from "@/lib/api-result";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const apiKey = process.env.DEEPGRAM_API_KEY?.trim();
  if (!apiKey) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "DEEPGRAM_API_KEY is missing",
    });
  }

  try {
    const response = await fetch("https://api.deepgram.com/v1/projects", {
      headers: {
        Authorization: `Token ${apiKey}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const body = await response.text();
      return jsonResult({
        ok: false,
        status: "fail",
        message: `Deepgram rejected the key (HTTP ${response.status})`,
        detail: body.slice(0, 240),
      });
    }

    const data = (await response.json()) as {
      projects?: Array<{ name?: string; project_id?: string }>;
    };
    const count = data.projects?.length ?? 0;
    const first = data.projects?.[0]?.name || data.projects?.[0]?.project_id;

    return jsonResult({
      ok: true,
      status: "pass",
      message: "Deepgram API key works",
      detail: first ? `projects=${count} · first=${first}` : `projects=${count}`,
    });
  } catch (error) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "Deepgram request failed",
      detail: (error as Error).message,
    });
  }
}
