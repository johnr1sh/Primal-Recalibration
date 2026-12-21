"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, AlertCircle, CheckCircle2, Clock3, RefreshCw, Server, ShieldCheck, Sparkles, Database, HardDrive } from "lucide-react";

type HealthCheck = { id: string; label: string; status: "healthy" | "warning" | "error"; detail: string };
type DailyUsage = { date: string; label: string; requests: number };
type HealthData = {
  checkedAt: string;
  checks: HealthCheck[];
  usage: {
    requestsLast30Days: number;
    requestsLast7Days: number;
    daily: DailyUsage[];
    analyticsEventsLast30Days: number | null;
    truncated: boolean;
    appRequestLimit: string;
    providerQuotaAvailable: boolean;
  };
  usageAvailable: boolean;
  usageError: string | null;
  analyticsAvailable: boolean;
  analyticsError: string | null;
};

function UsageChart({ days }: { days: DailyUsage[] }) {
  const max = Math.max(1, ...days.map(day => day.requests));
  const points = days.map((day, index) => {
    const x = 8 + (index / Math.max(1, days.length - 1)) * 284;
    const y = 88 - (day.requests / max) * 68;
    return { ...day, x, y };
  });
  const line = points.map(point => point.x + "," + point.y).join(" ");
  const area = points.length ? "8,88 " + line + " 292,88" : "";
  return <div className="system-health-chart">
    <svg viewBox="0 0 300 104" role="img" aria-label="Daily Sage requests over the last 30 days">
      <line x1="8" y1="20" x2="292" y2="20" />
      <line x1="8" y1="54" x2="292" y2="54" />
      <line x1="8" y1="88" x2="292" y2="88" />
      {area && <polygon points={area} className="system-health-chart-area" />}
      {line && <polyline points={line} className="system-health-chart-line" />}
      {points.filter((_, index) => index % 5 === 0 || index === points.length - 1).map(point => <circle key={point.date} cx={point.x} cy={point.y} r="2.7" />)}
    </svg>
    <div className="system-health-chart-labels"><span>{days[0]?.label}</span><span>{days[Math.floor(days.length / 2)]?.label}</span><span>{days[days.length - 1]?.label}</span></div>
  </div>;
}

export function SystemHealthPage() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true); else setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/system-health", { cache: "no-store", headers: { "Cache-Control": "no-cache" } });
      const payload = await response.json() as HealthData & { error?: string };
      if (!response.ok) throw new Error(payload.error || "System health could not be loaded.");
      setData(payload);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "System health could not be loaded.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const summary = useMemo(() => {
    if (!data) return { label: "Waiting for checks", status: "warning" as const, count: 0 };
    const failed = data.checks.filter(check => check.status === "error").length;
    const warnings = data.checks.filter(check => check.status === "warning").length;
    return failed
      ? { label: "Needs attention", status: "error" as const, count: failed }
      : warnings
        ? { label: "Some checks need review", status: "warning" as const, count: warnings }
        : { label: "All systems operational", status: "healthy" as const, count: 0 };
  }, [data]);

  const icons = { database: Database, auth: ShieldCheck, storage: HardDrive, gemini: Sparkles };
  return <div className="admin-system-health">
    <div className="system-health-heading">
      <div><h2>System Health</h2><p>Check the services that keep your website and admin workspace running.</p></div>
      <button type="button" className="admin-outline-action" onClick={() => void refresh(true)} disabled={loading || refreshing}><RefreshCw size={15} className={refreshing ? "system-health-spin" : ""}/> Refresh</button>
    </div>

    {error && <div className="system-health-error" role="alert"><AlertCircle size={17}/><span>{error}</span><button type="button" onClick={() => void refresh()}>Try again</button></div>}

    {loading && !data ? <div className="system-health-loading"><RefreshCw size={18} className="system-health-spin"/> Checking website services…</div> : data && <>
      <section className={"system-health-summary " + summary.status}>
        <div className="system-health-summary-icon">{summary.status === "healthy" ? <CheckCircle2 size={22}/> : <AlertCircle size={22}/>}</div>
        <div><strong>{summary.label}</strong><p>{summary.status === "healthy" ? "Your connected services responded to their checks." : summary.count + " check" + (summary.count === 1 ? "" : "s") + " need attention."}</p></div>
        <span>Checked {new Intl.DateTimeFormat("en-AU", { hour: "numeric", minute: "2-digit" }).format(new Date(data.checkedAt))}</span>
      </section>

      <section className="system-health-section">
        <div className="system-health-section-title"><h3>Connections</h3><span>{data.checks.filter(check => check.status === "healthy").length} of {data.checks.length} responding</span></div>
        <div className="system-health-checks">
          {data.checks.map(check => {
            const Icon = icons[check.id as keyof typeof icons] || Server;
            return <article className="system-health-check" key={check.id}>
              <span className="system-health-check-icon"><Icon size={18}/></span>
              <div><strong>{check.label}</strong><p>{check.detail}</p></div>
              <span className={"system-health-status " + check.status}>{check.status === "healthy" ? "Connected" : check.status === "warning" ? "Review" : "Unavailable"}</span>
            </article>;
          })}
        </div>
      </section>

      <section className="system-health-section">
        <div className="system-health-section-title"><h3>Sage usage</h3><span>Last 30 days</span></div>
        <div className="system-health-metrics">
          <article><span>Requests this month</span><strong>{data.usageAvailable ? data.usage.requestsLast30Days.toLocaleString("en") : "—"}</strong><small>Recorded admin requests</small></article>
          <article><span>Requests this week</span><strong>{data.usageAvailable ? data.usage.requestsLast7Days.toLocaleString("en") : "—"}</strong><small>Last 7 days</small></article>
          <article><span>Website analytics events</span><strong>{data.analyticsAvailable && data.usage.analyticsEventsLast30Days !== null ? data.usage.analyticsEventsLast30Days.toLocaleString("en") : "—"}</strong><small>Last 30 days</small></article>
        </div>
        <div className="system-health-chart-card">
          <div className="system-health-chart-heading"><strong>Daily AI requests</strong><span>30-day activity</span></div>
          {data.usageAvailable ? <UsageChart days={data.usage.daily}/> : <p className="system-health-muted">{data.usageError || "Usage history is unavailable."}</p>}
        </div>
        <div className="system-health-quota">
          <div className="system-health-quota-icon"><Clock3 size={18}/></div>
          <div><strong>About usage limits</strong><p>The app currently limits Sage to 16 requests per minute per admin account. This is a short-term protection limit, not a monthly allowance. Google does not expose the API key’s remaining quota or reset time through this check, so an exact date or percentage until the provider limit is reached cannot be calculated here.</p><small>{data.usage.appRequestLimit}{data.usage.truncated ? " · The displayed history reached its 5,000-record reporting cap." : ""}</small></div>
        </div>
      </section>
    </>}
  </div>;
}
