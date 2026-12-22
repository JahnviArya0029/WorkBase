import { useEffect, useRef, useState } from "react";
import { Sparkles, TrendingUp, Lightbulb, RefreshCw } from "lucide-react";
import { Card, Button, Spinner } from "../ui";
import { aiApi } from "../../lib/services";
import { toast } from "sonner";

const isInsightList = (value) =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((item) => typeof item === "string" && item.trim());

const isInsightsPayload = (value) =>
  value &&
  typeof value.headline === "string" &&
  value.headline.trim() &&
  Number.isFinite(value.healthScore) &&
  isInsightList(value.insights) &&
  isInsightList(value.recommendations);

/**
 * AI Sales Insights panel — calls Gemini to analyse the current pipeline and
 * surface a health score, observations and recommendations.
 */
export function AiInsightsCard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const run = async ({ notify = false } = {}) => {
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const insights = await aiApi.salesInsights();
      if (requestId.current !== id) return;
      if (!isInsightsPayload(insights)) {
        throw new Error("Sales insights were incomplete. Please try again.");
      }
      setData({
        ...insights,
        healthScore: Math.max(0, Math.min(100, Math.round(insights.healthScore))),
      });
    } catch (err) {
      if (requestId.current !== id) return;
      const message = err.message || "Could not generate insights";
      setError(message);
      if (notify) toast.error(message);
    } finally {
      if (requestId.current === id) setLoading(false);
    }
  };

  useEffect(() => {
    run();
    return () => {
      requestId.current += 1;
    };
    // Load once when the dashboard mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">AI Sales Insights</h3>
            <p className="text-xs text-ink-soft">Powered by Gemini</p>
          </div>
        </div>
        {(data || error) && (
          <button
            onClick={() => run({ notify: true })}
            disabled={loading}
            className="rounded-lg p-1.5 text-ink-soft transition hover:bg-surface-muted hover:text-ink disabled:opacity-50"
            title="Regenerate"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        )}
      </div>

      {loading && !data ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <Spinner />
          <p className="mt-3 text-sm text-ink-soft">Analyzing your pipeline…</p>
        </div>
      ) : error && !data ? (
        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <p className="max-w-xs text-sm text-ink-soft">{error}</p>
          <Button className="mt-4" size="sm" onClick={() => run({ notify: true })}>
            <RefreshCw className="h-4 w-4" /> Try again
          </Button>
        </div>
      ) : !data ? (
        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <p className="max-w-xs text-sm text-ink-soft">
            Get an instant, data-driven read on your pipeline health and what to
            do next.
          </p>
          <Button className="mt-4" size="sm" onClick={() => run({ notify: true })}>
            <Sparkles className="h-4 w-4" /> Analyze pipeline
          </Button>
        </div>
      ) : (
        <div className="mt-4 flex-1 space-y-4 overflow-y-auto no-scrollbar">
          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
          )}
          <div className="rounded-2xl bg-brand-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-brand-700">
                Health score
              </span>
              <span className="text-lg font-bold text-brand-700">
                {data.healthScore}/100
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${data.healthScore}%` }}
              />
            </div>
            <p className="mt-2.5 text-sm font-medium text-ink">{data.headline}</p>
          </div>

          <Section icon={TrendingUp} title="Observations" items={data.insights} />
          <Section
            icon={Lightbulb}
            title="Recommendations"
            items={data.recommendations}
          />
        </div>
      )}
    </Card>
  );
}

function Section({ icon: Icon, title, items = [] }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
        <Icon className="h-4 w-4 text-brand-600" /> {title}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-ink-soft">Nothing was returned for this section.</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((t, i) => (
            <li key={i} className="flex gap-2 text-sm text-ink-soft">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-300" />
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
