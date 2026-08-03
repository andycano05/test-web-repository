export type EnvKeyDef = {
  key: string;
  group: string;
  required: boolean;
  secret: boolean;
  description: string;
};

/** Env vars used by the production website stack. Names only — no values. */
export const ENV_KEYS: EnvKeyDef[] = [
  {
    key: "NEXT_PUBLIC_FIREBASE_API_KEY",
    group: "Firebase Client",
    required: true,
    secret: false,
    description: "Firebase Web API key",
  },
  {
    key: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    group: "Firebase Client",
    required: true,
    secret: false,
    description: "Firebase Auth domain",
  },
  {
    key: "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    group: "Firebase Client",
    required: true,
    secret: false,
    description: "Firebase project id",
  },
  {
    key: "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
    group: "Firebase Client",
    required: true,
    secret: false,
    description: "Firebase Storage bucket",
  },
  {
    key: "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
    group: "Firebase Client",
    required: true,
    secret: false,
    description: "Firebase messaging sender id",
  },
  {
    key: "NEXT_PUBLIC_FIREBASE_APP_ID",
    group: "Firebase Client",
    required: true,
    secret: false,
    description: "Firebase app id",
  },
  {
    key: "FIREBASE_SERVICE_ACCOUNT_PATH",
    group: "Firebase Admin",
    required: false,
    secret: true,
    description: "Path to service account JSON (or use JSON / discrete fields)",
  },
  {
    key: "FIREBASE_SERVICE_ACCOUNT_JSON",
    group: "Firebase Admin",
    required: false,
    secret: true,
    description: "Inline service account JSON",
  },
  {
    key: "FIREBASE_CLIENT_EMAIL",
    group: "Firebase Admin",
    required: false,
    secret: false,
    description: "Service account client email (with private key)",
  },
  {
    key: "FIREBASE_PRIVATE_KEY",
    group: "Firebase Admin",
    required: false,
    secret: true,
    description: "Service account private key",
  },
  {
    key: "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
    group: "Google",
    required: true,
    secret: false,
    description: "Google OAuth web client id",
  },
  {
    key: "DEEPSEEK_API_KEY",
    group: "AI / Speech",
    required: true,
    secret: true,
    description: "DeepSeek API key (diagram lab / LLM)",
  },
  {
    key: "DEEPGRAM_API_KEY",
    group: "AI / Speech",
    required: true,
    secret: true,
    description: "Deepgram API key (transcription)",
  },
  {
    key: "BREVO_API_KEY",
    group: "Email (Brevo)",
    required: true,
    secret: true,
    description: "Brevo transactional email API key",
  },
  {
    key: "BREVO_SENDER_EMAIL",
    group: "Email (Brevo)",
    required: true,
    secret: false,
    description: "Verified sender email",
  },
  {
    key: "BREVO_SENDER_NAME",
    group: "Email (Brevo)",
    required: false,
    secret: false,
    description: "Sender display name",
  },
  {
    key: "BREVO_RECIPIENT_EMAIL",
    group: "Email (Brevo)",
    required: false,
    secret: false,
    description: "Default admin recipient",
  },
  {
    key: "BREVO_RECIPIENT_NAME",
    group: "Email (Brevo)",
    required: false,
    secret: false,
    description: "Default admin recipient name",
  },
  {
    key: "ADMIN_ALERT_EMAIL",
    group: "Email (Brevo)",
    required: false,
    secret: false,
    description: "Alert / feedback recipient override",
  },
  {
    key: "STRIPE_SECRET_KEY",
    group: "Payments",
    required: true,
    secret: true,
    description: "Stripe secret key",
  },
  {
    key: "STRIPE_WEBHOOK_SECRET",
    group: "Payments",
    required: false,
    secret: true,
    description: "Stripe webhook signing secret",
  },
  {
    key: "REVENUECAT_SECRET_API_KEY",
    group: "Payments",
    required: true,
    secret: true,
    description: "RevenueCat secret API key",
  },
  {
    key: "NEXT_PUBLIC_SITE_URL",
    group: "Site",
    required: false,
    secret: false,
    description: "Public site URL (use http://localhost:3000 locally)",
  },
  {
    key: "NEXT_PUBLIC_APP_STORE_URL",
    group: "Site",
    required: false,
    secret: false,
    description: "iOS App Store URL",
  },
  {
    key: "NEXT_PUBLIC_PLAY_STORE_URL",
    group: "Site",
    required: false,
    secret: false,
    description: "Google Play Store URL",
  },
  {
    key: "NEXT_PUBLIC_GA_MEASUREMENT_ID",
    group: "Site",
    required: false,
    secret: false,
    description: "Google Analytics measurement id",
  },
];

export type LiveProbeId =
  | "firebase"
  | "firebase-admin"
  | "google"
  | "deepseek"
  | "deepgram"
  | "brevo"
  | "stripe"
  | "revenuecat";

export type LiveProbeDef = {
  id: LiveProbeId;
  label: string;
  description: string;
};

export const LIVE_PROBES: LiveProbeDef[] = [
  {
    id: "firebase",
    label: "Firebase Client",
    description: "Initialize Firebase JS SDK with NEXT_PUBLIC_* config",
  },
  {
    id: "firebase-admin",
    label: "Firebase Admin",
    description: "Load service account and list one Auth user page",
  },
  {
    id: "google",
    label: "Google Client ID",
    description: "Validate OAuth client id format / presence",
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    description: "Call DeepSeek models endpoint with your key",
  },
  {
    id: "deepgram",
    label: "Deepgram",
    description: "Call Deepgram projects endpoint with your key",
  },
  {
    id: "brevo",
    label: "Brevo",
    description: "Call Brevo account endpoint with your key",
  },
  {
    id: "stripe",
    label: "Stripe",
    description: "Retrieve Stripe account with STRIPE_SECRET_KEY",
  },
  {
    id: "revenuecat",
    label: "RevenueCat",
    description: "Call RevenueCat /v2/projects with secret key",
  },
];

export function maskValue(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 8) return "••••";
  return `${trimmed.slice(0, 4)}…${trimmed.slice(-4)}`;
}
