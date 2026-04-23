/**
 * VisualizePage.jsx
 * GET /visualize/:generation_id — inspect per-token watermarking decisions (F5).
 * Shows: symbol filter chips, green ratio chart, full scrollable token log.
 */
import { useState, useEffect } from "react";
import { T, S, cx } from "../design-system";
import {
  Field, FocusInput, ErrorBox, StatCard, SectionTitle,
  InfoBanner, PrimaryButton, SecondaryButton, Badge,
  TokenTable, GreenRatioChart,
} from "../components/UI";
import { getVisualize } from "../api";

export default function VisualizePage({ last }) {
  const [genId, setGenId]       = useState(last?.generation_id ?? "");
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState("");
  const [filterPos, setFilterPos] = useState(null); // null = show all

  // Keep genId in sync if a new generation arrives from another tab
  useEffect(() => {
    if (last?.generation_id) setGenId(last.generation_id);
  }, [last?.generation_id]);

  const handleLoad = async () => {
    if (!genId.trim()) { setError("Please enter a Generation ID."); return; }
    setLoading(true); setError(""); setResult(null); setFilterPos(null);
    try {
      const data = await getVisualize(genId.trim());
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredLog = result?.token_log?.filter(
    r => filterPos === null || r.position === filterPos
  ) ?? [];

  // Aggregate per-position hit rate
  const positionStats = result?.symbols_embedded?.map((sym, i) => {
    const steps = result.token_log?.filter(r => r.position === i) ?? [];
    const hits  = steps.filter(r => r.in_colorlist).length;
    return { sym, position: i, total: steps.length, hits, rate: steps.length ? hits / steps.length : 0 };
  }) ?? [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: T.sp[5] }}>

      {/* ── Fetch bar ── */}
      <div style={S.card}>
        <SectionTitle
          title="Token Step Visualizer (F5)"
          sub="Inspect per-token watermarking decisions logged during generation"
        />

        <div className="visualize-load-row" style={{ display: "flex", gap: T.sp[3] }}>
          <FocusInput
            value={genId}
            onChange={e => setGenId(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLoad()}
            placeholder="Paste Generation UUID here…"
            style={{ fontFamily: T.font.mono }}
          />
          <PrimaryButton
            loading={loading}
            onClick={handleLoad}
            style={{ width: "auto", paddingLeft: T.sp[6], paddingRight: T.sp[6], paddingTop: T.sp[3], paddingBottom: T.sp[3] }}
          >
            Load
          </PrimaryButton>
        </div>

        {last && (
          <div style={{ marginTop: T.sp[3] }}>
            <InfoBanner msg={`Auto-filled from last generation (${last.generation_id?.slice(0, 8)}…) — press Load or Enter`} />
          </div>
        )}
        {error && <div style={{ marginTop: T.sp[3] }}><ErrorBox msg={error} /></div>}
      </div>

      {/* ── Results ── */}
      {result && (
        <>
          {/* Top stats */}
          <div style={{ display: "flex", gap: T.sp[3], flexWrap: "wrap" }}>
            <StatCard label="Symbols Embedded" value={result.symbols_embedded?.length ?? 0} color={T.color.primary} />
            <StatCard label="Token Steps Logged" value={result.token_log?.length ?? 0} />
            <StatCard label="Radix" value={result.radix} color={T.color.primary} />
            <StatCard label="Seed" value={result.seed} />
          </div>

          {/* Symbol filter chips + position stats */}
          <div style={S.card}>
            <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[3] }}>
              Embedded Symbols{" "}
              <span style={{ fontWeight: T.font.regular, color: T.color.slate500, fontSize: T.font.sm }}>
                (click to filter log by symbol position)
              </span>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: T.sp[2], marginBottom: T.sp[4] }}>
              <button
                onClick={() => setFilterPos(null)}
                style={{
                  padding:      `${T.sp[1]}px ${T.sp[3]}px`,
                  background:   filterPos === null ? T.color.primary : T.color.slate100,
                  color:        filterPos === null ? T.color.white : T.color.slate600,
                  border:       "none",
                  borderRadius: T.r.md,
                  cursor:       "pointer",
                  fontSize:     T.font.xs,
                  fontWeight:   T.font.semibold,
                  transition:   "all 0.15s ease",
                }}
              >
                All
              </button>
              {result.symbols_embedded?.map((sym, i) => (
                <button
                  key={i}
                  onClick={() => setFilterPos(filterPos === i ? null : i)}
                  style={{
                    padding:      `${T.sp[1]}px ${T.sp[3]}px`,
                    background:   filterPos === i ? T.color.primary : T.color.primaryLight,
                    color:        filterPos === i ? T.color.white : T.color.primary,
                    border:       "none",
                    borderRadius: T.r.md,
                    cursor:       "pointer",
                    fontFamily:   T.font.mono,
                    fontSize:     T.font.xs,
                    fontWeight:   T.font.bold,
                    transition:   "all 0.15s ease",
                  }}
                >
                  [{i}] {sym}
                </button>
              ))}
            </div>

            {/* Per-position vote accuracy */}
            {positionStats.length > 0 && (
              <>
                <div style={{ fontSize: T.font.xs, fontWeight: T.font.semibold, color: T.color.slate500, marginBottom: T.sp[2], textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Per-Position Hit Rate
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: T.sp[2] }}>
                  {positionStats.map(({ sym, position, total, hits, rate }) => {
                    const bg = rate > 0.6 ? T.color.successLight : rate > 0.4 ? T.color.accentLight : T.color.dangerLight;
                    const fc = rate > 0.6 ? T.color.success       : rate > 0.4 ? T.color.accent       : T.color.danger;
                    return (
                      <div
                        key={position}
                        onClick={() => setFilterPos(filterPos === position ? null : position)}
                        style={{ textAlign: "center", padding: `${T.sp[2]}px ${T.sp[3]}px`, background: bg, borderRadius: T.r.md, minWidth: 52, cursor: "pointer", border: filterPos === position ? `2px solid ${fc}` : "2px solid transparent" }}
                      >
                        <div style={{ fontWeight: T.font.bold, fontFamily: T.font.mono, fontSize: T.font.sm, color: T.color.navy }}>{sym}</div>
                        <div style={{ fontSize: T.font.xs, color: fc, fontWeight: T.font.semibold }}>{(rate * 100).toFixed(0)}%</div>
                        <div style={{ fontSize: T.font.xs, color: T.color.slate400 }}>{hits}/{total}</div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Green ratio chart */}
          <GreenRatioChart tokenLog={result.token_log ?? []} />

          {/* Token log table */}
          <div style={S.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[4] }}>
              <div style={{ fontWeight: T.font.semibold }}>
                Per-Token Step Log{" "}
                <span style={{ fontWeight: T.font.regular, color: T.color.slate500, fontSize: T.font.sm }}>
                  ({filteredLog.length} steps{filterPos !== null ? `, pos=${filterPos}` : ""})
                </span>
              </div>
              <div style={{ display: "flex", gap: T.sp[2] }}>
                {filterPos !== null && (
                  <SecondaryButton style={{ fontSize: T.font.xs, padding: `${T.sp[1]}px ${T.sp[3]}px` }} onClick={() => setFilterPos(null)}>
                    Clear Filter
                  </SecondaryButton>
                )}
                <SecondaryButton
                  style={{ fontSize: T.font.xs, padding: `${T.sp[1]}px ${T.sp[3]}px` }}
                  onClick={() => {
                    const csv = [
                      "step,position,symbol,effective_delta,entropy_before,entropy_ratio,top_prob_before,top_prob_after,in_colorlist,green_ratio_so_far",
                      ...filteredLog.map(r =>
                        `${r.step},${r.position},${r.symbol},${r.effective_delta},${r.entropy_before},${r.entropy_ratio},${r.top_prob_before},${r.top_prob_after},${r.in_colorlist},${r.green_ratio_so_far}`
                      ),
                    ].join("\n");
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
                    a.download = `token_log_${genId.slice(0, 8)}.csv`;
                    a.click();
                  }}
                >
                  ⬇ Export CSV
                </SecondaryButton>
              </div>
            </div>
            <TokenTable rows={filteredLog} />
          </div>

          {/* Entropy distribution mini-chart */}
          {result.token_log?.length > 0 && (
            <div style={S.card}>
              <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[3] }}>
                Effective Delta Distribution{" "}
                <span style={{ fontWeight: T.font.regular, color: T.color.slate500, fontSize: T.font.sm }}>
                  (F1 adaptive gamma effect)
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 60 }}>
                {(filteredLog.length ? filteredLog : result.token_log).map((row, i) => {
                  const maxDelta = Math.max(...result.token_log.map(r => r.effective_delta ?? 0), 1);
                  const h = ((row.effective_delta ?? 0) / maxDelta) * 100;
                  return (
                    <div
                      key={i}
                      title={`Step ${row.step}: δ_eff=${row.effective_delta?.toFixed(2)}`}
                      style={{
                        flex:         1,
                        background:   row.in_colorlist ? T.color.primary : T.color.slate300,
                        borderRadius: `${T.r.sm}px ${T.r.sm}px 0 0`,
                        height:       `${h}%`,
                        minWidth:     1,
                        opacity:      0.85,
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: T.sp[1], fontSize: T.font.xs, color: T.color.slate400 }}>
                <span>Step 0</span>
                <span style={{ color: T.color.primary }}>■ in colorlist</span>
                <span style={{ color: T.color.slate400 }}>■ not in colorlist</span>
                <span>Step {result.token_log.length}</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
