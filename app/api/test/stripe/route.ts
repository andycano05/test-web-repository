import { jsonResult } from "@/lib/api-result";
import Stripe from "stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "STRIPE_SECRET_KEY is missing",
    });
  }

  try {
    const stripe = new Stripe(secret);
    const account = await stripe.accounts.retrieve();
    const webhook = process.env.STRIPE_WEBHOOK_SECRET?.trim();

    return jsonResult({
      ok: true,
      status: webhook ? "pass" : "warn",
      message: "Stripe secret key works",
      detail: `account=${account.id} · livemode=${String(account.charges_enabled ?? "n/a")} · webhookSecret=${
        webhook ? "set" : "missing"
      }`,
    });
  } catch (error) {
    return jsonResult({
      ok: false,
      status: "fail",
      message: "Stripe probe failed",
      detail: (error as Error).message,
    });
  }
}
