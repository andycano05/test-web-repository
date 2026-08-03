"use client";

import { LIVE_PROBES, type LiveProbeId } from "@/lib/env-keys";
import { useCallback, useEffect, useMemo, useState } from "react";

type KeyStatus = {
  key: string;
  group: string;
  required: boolean;
  secret: boolean;
  description: string;
  present: boolean;
  preview: string;
};

type EnvStatusResponse = {
  ok: boolean;
  node: string;
  adminConfigured: boolean;
  summary: {
    total: number;
    present: number;
    requiredMissing: string[];
    optionalMissing: string[];
  };
  keys: KeyStatus[];
};

type ProbeResult = {
  ok: boolean;
  status: "pass" | "fail" | "warn" | "skip" | "pending" | "running";
  message: string;
  detail?: string;
};

const STATUS_COLOR: Record<string, string> = {
  pass: "text-[var(--pass)]",
  fail: "text-[var(--fail)]",
  warn: "text-[var(--warn)]",
  skip: "text-[var(--muted)]",
  pending: "text-[var(--muted)]",
  running: "text-[var(--warn)]",
};

const STATUS_DOT: Record<string, string> = {
  pass: "bg-[var(--pass)]",
  fail: "bg-[var(--fail)]",
  warn: "bg-[var(--warn)]",
  skip: "bg-[var(--muted)]",
  pending: "bg-[var(--muted)]",
  running: "bg-[var(--warn)] animate-pulse",
};

export default function EnvDashboard() {
  const [envStatus, setEnvStatus] = useState<EnvStatusResponse | null>(null);
  const [envError, setEnvError] = useState<string | null>(null);
  const [loadingEnv, setLoadingEnv] = useState(true);
  const [probes, setProbes] = useState<Record<LiveProbeId, ProbeResult>>(() =>
    Object.fromEntries(
      LIVE_PROBES.map((p) => [
        p.id,
        { ok: false, status: "pending", message: "Not run yet" },
      ])
    ) as Record<LiveProbeId, ProbeResult>
  );
  const [runningAll, setRunningAll] = useState(false);

  const loadEnv = useCallback(async () => {
    setLoadingEnv(true);
    setEnvError(null);
    try {
      const res = await fetch("/api/env-status", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as EnvStatusResponse;
      setEnvStatus(data);
    } catch (error) {
      setEnvError((error as Error).message);
    } finally {
      setLoadingEnv(false);
    }
  }, []);

  useEffect(() => {
    void loadEnv();
  }, [loadEnv]);

  const runProbe = useCallback(async (id: LiveProbeId) => {
    setProbes((prev) => ({
      ...prev,
      [id]: { ok: false, status: "running", message: "Testing…" },
    }));

    try {
      const res = await fetch(`/api/test/${id}`, {
        method: "POST",
        cache: "no-store",
      });
      const data = (await res.json()) as ProbeResult;
      setProbes((prev) => ({
        ...prev,
        [id]: {
          ok: data.ok,
          status: data.status || (data.ok ? "pass" : "fail"),
          message: data.message,
          detail: data.detail,
        },
      }));
    } catch (error) {
      setProbes((prev) => ({
        ...prev,
        [id]: {
          ok: false,
          status: "fail",
          message: "Request failed",
          detail: (error as Error).message,
        },
      }));
    }
  }, []);

  const runAllProbes = useCallback(async () => {
    setRunningAll(true);
    for (const probe of LIVE_PROBES) {
      await runProbe(probe.id);
    }
    setRunningAll(false);
  }, [runProbe]);

  const groups = useMemo(() => {
    if (!envStatus) return [] as Array<[string, KeyStatus[]]>;
    const map = new Map<string, KeyStatus[]>();
    for (const key of envStatus.keys) {
      const list = map.get(key.group) || [];
      list.push(key);
      map.set(key.group, list);
    }
    return Array.from(map.entries());
  }, [envStatus]);

  const probeSummary = useMemo(() => {
    const values = Object.values(probes);
    return {
      pass: values.filter((p) => p.status === "pass").length,
      fail: values.filter((p) => p.status === "fail").length,
      warn: values.filter((p) => p.status === "warn").length,
    };
  }, [probes]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-10 border-b border-[var(--line)] pb-8">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.22em] text-[var(--muted)]">
          Website stack · pre-transfer check
        </p>
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Environment Check
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
          This repository is not the product website. It installs the same Next.js
          dependency stack and lets you verify that <code className="font-mono text-[13px] text-ink-200">npm run dev</code> works
          and that API keys resolve before the real transfer.
        </p>
      </header>

      <section className="mb-8 grid gap-3 sm:grid-cols-3">
        <Stat
          label="Node"
          value={envStatus?.node || (loadingEnv ? "…" : "—")}
        />
        <Stat
          label="Env vars present"
          value={
            envStatus
              ? `${envStatus.summary.present}/${envStatus.summary.total}`
              : loadingEnv
                ? "…"
                : "—"
          }
        />
        <Stat
          label="Live probes"
          value={`${probeSummary.pass} pass · ${probeSummary.warn} warn · ${probeSummary.fail} fail`}
        />
      </section>

      <section className="mb-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void loadEnv()}
          className="rounded-md border border-[var(--line)] bg-[var(--bg-1)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--bg-2)]"
        >
          Refresh env status
        </button>
        <button
          type="button"
          onClick={() => void runAllProbes()}
          disabled={runningAll}
          className="rounded-md bg-[var(--pass)] px-4 py-2 text-sm font-semibold text-[#062214] transition hover:brightness-110 disabled:opacity-60"
        >
          {runningAll ? "Running probes…" : "Test all API keys"}
        </button>
      </section>

      {envError && (
        <p className="mb-6 rounded-md border border-[var(--fail)]/40 bg-[var(--fail)]/10 px-4 py-3 text-sm text-[var(--fail)]">
          Failed to load env status: {envError}
        </p>
      )}

      <section className="mb-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Live API probes</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Calls each provider with the keys from your local <code className="font-mono text-[12px]">.env.local</code>. Values never leave this machine except to that provider.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {LIVE_PROBES.map((probe) => {
            const result = probes[probe.id];
            return (
              <div
                key={probe.id}
                className="flex flex-col gap-3 rounded-lg border border-[var(--line)] bg-[var(--bg-1)]/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full ${STATUS_DOT[result.status]}`}
                    />
                    <h3 className="font-medium text-white">{probe.label}</h3>
                    <span
                      className={`font-mono text-xs uppercase tracking-wide ${STATUS_COLOR[result.status]}`}
                    >
                      {result.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--muted)]">{probe.description}</p>
                  <p className="mt-2 text-sm text-ink-100">{result.message}</p>
                  {result.detail && (
                    <p className="mt-1 break-all font-mono text-xs text-[var(--muted)]">
                      {result.detail}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void runProbe(probe.id)}
                  disabled={result.status === "running" || runningAll}
                  className="shrink-0 rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-ink-100 transition hover:bg-[var(--bg-2)] disabled:opacity-50"
                >
                  {result.status === "running" ? "Testing…" : "Test"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">Environment variables</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Copy <code className="font-mono text-[12px]">.env.example</code> →{" "}
            <code className="font-mono text-[12px]">.env.local</code> and fill your own keys.
            Restart <code className="font-mono text-[12px]">npm run dev</code> after changes.
          </p>
          {envStatus && !envStatus.adminConfigured && (
            <p className="mt-3 text-sm text-[var(--warn)]">
              Firebase Admin is not configured yet (path / JSON / client email + private key).
            </p>
          )}
          {envStatus && envStatus.summary.requiredMissing.length > 0 && (
            <p className="mt-2 text-sm text-[var(--fail)]">
              Required missing: {envStatus.summary.requiredMissing.join(", ")}
            </p>
          )}
        </div>

        {loadingEnv && !envStatus ? (
          <p className="text-sm text-[var(--muted)]">Loading env status…</p>
        ) : (
          <div className="space-y-6">
            {groups.map(([group, keys]) => (
              <div key={group}>
                <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                  {group}
                </h3>
                <div className="overflow-hidden rounded-lg border border-[var(--line)]">
                  {keys.map((key, index) => (
                    <div
                      key={key.key}
                      className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                        index > 0 ? "border-t border-[var(--line)]" : ""
                      } bg-[var(--bg-1)]/60`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="font-mono text-[13px] text-ink-100">{key.key}</code>
                          {key.required ? (
                            <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[var(--muted)]">
                              required
                            </span>
                          ) : (
                            <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[var(--muted)]">
                              optional
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-[var(--muted)]">{key.description}</p>
                      </div>
                      <div className="shrink-0 text-left sm:text-right">
                        <p
                          className={`text-sm font-medium ${
                            key.present ? STATUS_COLOR.pass : STATUS_COLOR.fail
                          }`}
                        >
                          {key.present ? "present" : "missing"}
                        </p>
                        <p className="font-mono text-xs text-[var(--muted)]">{key.preview}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="mt-14 border-t border-[var(--line)] pt-6 text-sm text-[var(--muted)]">
        Ready when <code className="font-mono text-[12px]">npm run dev</code> serves this page
        and critical probes are green. Product source is delivered only after transfer.
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-1)]/70 px-4 py-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-white">{value}</p>
    </div>
  );
}
