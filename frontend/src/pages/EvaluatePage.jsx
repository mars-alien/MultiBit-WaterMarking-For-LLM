/**
 * EvaluatePage.jsx
 * POST /evaluate — full encode→decode pipeline with quality metrics (F6).
 * Returns z_score, perplexity, bit_accuracy, green_ratio, token_log, etc.
 */
import { useState } from "react";
import { T, S, cx } from "../design-system";
import {
  Field, FocusInput, FocusTextarea, FocusSelect,
  ErrorBox, StatCard, SectionTitle, EmptyState,
  PrimaryButton, Badge, TokenTable, GreenRatioChart,
  MODELS, RADIX_OPTS,
} from "../components/UI";
import { postEvaluate } from "../api";

const DEFAULT = {
  prompt:         "The future of artificial intelligence is",
  message:        "hello",
  delta:          3.0,
  gamma:          0.5,
  radix:          4,
  seed:           42,
  max_new_tokens: 600,
  model_name:     "gpt2",
  redundancy:     1,
};

export default function EvaluatePage() {
  const [f, setF]           = useState(DEFAULT);
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");
  const [showAllLog, setShowAllLog] = useState(false);

  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const handleEval = async () => {
    setLoading(true); setError(""); setResult(null); setShowAllLog(false);
    try {
      const data = await postEvaluate(f);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-two-col page-evaluate" style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: T.sp[6], alignItems: "start" }}>

      {/* ── LEFT: Form ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        <div style={S.card}>
          <SectionTitle  title="Evaluate Pipeline" sub="Run full encode→decode and measure quality metrics (F6)" />

          <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
            <Field label="Prompt">
              <FocusTextarea value={f.prompt} onChange={e => set("prompt", e.target.value)} style={{ minHeight: 68 }} />
            </Field>

            <Field label="Message">
              <FocusInput value={f.message} onChange={e => set("message", e.target.value)} />
            </Field>

            <div className="form-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[3] }}>
              <Field label="Model">
                <FocusSelect value={f.model_name} onChange={e => set("model_name", e.target.value)}>
                  {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                </FocusSelect>
              </Field>

              <Field label="Radix">
                <FocusSelect value={f.radix} onChange={e => set("radix", Number(e.target.value))}>
                  {RADIX_OPTS.map(r => <option key={r.v} value={r.v}>{r.v}</option>)}
                </FocusSelect>
              </Field>

              <Field label="Delta (δ)">
                <FocusInput type="number" step="0.5" value={f.delta} onChange={e => set("delta", e.target.value)} />
              </Field>

              <Field label="Gamma (γ)">
                <FocusInput type="number" step="0.05" value={f.gamma} onChange={e => set("gamma", e.target.value)} />
              </Field>

              <Field label="Seed">
                <FocusInput type="number" value={f.seed} onChange={e => set("seed", e.target.value)} />
              </Field>

              <Field label="Max Tokens">
                <FocusInput type="number" value={f.max_new_tokens} onChange={e => set("max_new_tokens", e.target.value)} />
              </Field>

              <Field label="Redundancy" style={{ gridColumn: "span 2" }}>
                <FocusInput type="number" min="1" value={f.redundancy} onChange={e => set("redundancy", e.target.value)} />
              </Field>
            </div>
          </div>
        </div>

        <PrimaryButton loading={loading} onClick={handleEval}>
          Run Full Evaluation
        </PrimaryButton>
        <ErrorBox msg={error} />
      </div>

      {/* ── RIGHT: Results ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        {!result && <EmptyState  text="Configure and run evaluation to see quality metrics" />}

        {result && (
          <>
            {/* Metric grid */}
            <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: T.sp[3] }}>
              <StatCard
                label="Z-Score"
                value={result.z_score?.toFixed(3)}
                color={result.z_score > 4 ? T.color.success : T.color.accent}
                sub={result.z_score > 4 ? "Detected" : "Not detected"}
              />
              <StatCard
                label="Bit Accuracy"
                value={`${((result.bit_accuracy ?? 0) * 100).toFixed(1)}%`}
                color={result.bit_accuracy > 0.9 ? T.color.success : result.bit_accuracy > 0.7 ? T.color.accent : T.color.danger}
              />
              <StatCard
                label="Perplexity"
                value={result.perplexity?.toFixed(2)}
                sub="Lower = better quality"
              />
              <StatCard label="Green Ratio"  value={result.green_ratio?.toFixed(3)}  color={T.color.primary} />
              <StatCard label="Mean Entropy" value={result.mean_entropy?.toFixed(3)} />
              <StatCard label="Mean Delta"   value={result.mean_delta?.toFixed(3)} />
            </div>

            {/* Status badges */}
            <div style={{ display: "flex", gap: T.sp[2], flexWrap: "wrap" }}>
              <Badge type={result.z_score > 4 ? "success" : "warning"}>
                {result.z_score > 4 ? "✓ Watermark Detected" : "⚠ Below z>4 Threshold"}
              </Badge>
              <Badge type={result.bit_accuracy > 0.9 ? "success" : result.bit_accuracy > 0.7 ? "warning" : "danger"}>
                {result.bit_accuracy > 0.9 ? "✓ High Bit Accuracy" : result.bit_accuracy > 0.7 ? "△ Moderate Accuracy" : "✗ Low Accuracy"}
              </Badge>
              <Badge type="neutral">R={result.radix} · seed={result.seed}</Badge>
              <Badge type="neutral">{result.symbol_count} symbols · {result.bit_length} bits</Badge>
            </div>

            {/* Generated text */}
            <div style={S.card}>
              <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[3] }}>Generated Text</div>
              <div style={cx(S.codeBlock, { maxHeight: 180, overflowY: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word" })}>
                {result.generated_text}
              </div>
            </div>

            {/* Green ratio chart */}
            {result.token_log?.length > 0 && (
              <GreenRatioChart tokenLog={result.token_log} />
            )}

            {/* Token step log */}
            {result.token_log?.length > 0 && (
              <div style={S.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[3] }}>
                  <div style={{ fontWeight: T.font.semibold }}>
                    Token Step Log{" "}
                    <span style={{ fontWeight: T.font.regular, color: T.color.slate500, fontSize: T.font.sm }}>
                      ({showAllLog ? result.token_log.length : Math.min(15, result.token_log.length)} of {result.token_log.length} steps)
                    </span>
                  </div>
                  {result.token_log.length > 15 && (
                    <button
                      style={cx(S.btnGhost, { fontSize: T.font.xs })}
                      onClick={() => setShowAllLog(p => !p)}
                    >
                      {showAllLog ? "Show less" : `Show all ${result.token_log.length}`}
                    </button>
                  )}
                </div>
                <TokenTable rows={result.token_log} maxRows={showAllLog ? undefined : 15} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
