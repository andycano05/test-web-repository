export type ProbeResult = {
  ok: boolean;
  status: "pass" | "fail" | "warn" | "skip";
  message: string;
  detail?: string;
};

export function jsonResult(result: ProbeResult, httpStatus = 200) {
  return Response.json(result, { status: httpStatus });
}
