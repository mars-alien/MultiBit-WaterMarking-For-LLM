/**
 * AttackPage.jsx
 * POST /attack — simulate 3 attack types on watermarked text and report z-scores (F3).
 * Attacks: random token replacement, word swap, simulated paraphrase.
 */
import { useState } from "react";
import { T, S, cx } from "../design-system";
import {
  Field, FocusInput, FocusTextarea, FocusSelect,
  ErrorBox, StatCard, SectionTitle, InfoBanner,
  EmptyState, PrimaryButton, Badge, MODELS, RADIX_OPTS,
} from "../components/UI";
import { postAttack } from "../api";

const ATTACK_DEFS = [
  { zKey: "z_original",      okKey: "detected_original",      label: "Original (no attack)",      emoji: "🟢" },
  { zKey: "z_random_replace",okKey: "detected_after_random",  label: "Random Token Replacement",  emoji: "🎲" },
  { zKey: "z_word_swap",     okKey: "detected_after_swap",    label: "Word Swap",                 emoji: "🔀" },
  { zKey: "z_paraphrase",    okKey: "detected_after_para",    label: "Simulated Paraphrase",      emoji: "🤖" },
];

function AttackBar({ label, emoji, z, detected, maxZ }) {
  const pct = Math.min(100, ((z ?? 0) / maxZ) * 100);
  return (
    <div style={{ marginBottom: T.sp[4] }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[2] }}>
        <span style={{ fontSize: T.font.sm, color: T.color.slate700, fontWeight: T.font.medium }}>
          {emoji} {label}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: T.sp[3] }}>
          <span style={{ fontFamily: T.font.mono, fontWeight: T.font.bold, fontSize: T.font.sm, color: T.color.slate900 }}>
            z = {(z ?? 0).toFixed(3)}
          </span>
          <Badge type={detected ? "success" : "danger"}>
            {detected ? "✓ Detected" : "✗ Evaded"}
          </Badge>
        </div>
      </div>
      <div style={{ height: 9, background: T.color.slate100, borderRadius: T.r.full, overflow: "hidden" }}>
        <div style={{
          height:       "100%",
          width:        `${pct}%`,
          background:   detected ? T.color.success : T.color.danger,
          borderRadius: T.r.full,
          transition:   "width 0.6s ease",
        }} />
      </div>
    </div>
  );
}

export default function AttackPage({ last }) {
  const [f, setF] = useState({
    text:         last?.generated_text ?? "",
    seed:         last?.seed           ?? 42,
    radix:        last?.radix          ?? 4,
    symbol_count: last?.symbol_count   ?? 0,
    model_name:   last?.model          ?? "gpt2",
    symbols_embedded: last?.symbols_embedded ?? [],
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");

  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const handleAttack = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await postAttack(f);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const survivedCount = result
    ? ATTACK_DEFS.filter(a => result[a.okKey]).length
    : 0;
  const maxZ = result
    ? Math.max(result.z_original ?? 0, result.z_random_replace ?? 0, result.z_word_swap ?? 0, result.z_paraphrase ?? 0, 8)
    : 8;

  const summaryType =
    !result              ? "neutral"
    : survivedCount === 4 ? "success"
    : survivedCount > 0   ? "warning"
    :                       "danger";

  const summaryText =
    !result              ? ""
    : survivedCount === 4 ? " Fully Robust — watermark survived all attacks"
    : survivedCount > 0   ? ` Partially Robust — survived ${survivedCount}/4 scenarios`
    :                       " Compromised — watermark evaded by all attacks";

  const summaryHint = result && survivedCount < 4
    ? "Consider increasing δ (delta) or redundancy to improve robustness."
    : "";

  return (
    <div className="page-two-col page-attack" style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: T.sp[6], alignItems: "start" }}>

      {/* ── LEFT: Form ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        <div style={S.card}>
          <SectionTitle title="Attack Simulator" sub="Test watermark robustness against 3 attack strategies (F3)" />

          <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
            <Field label="Watermarked Text" hint="Full text (prompt + generated) to simulate attacks on">
              <FocusTextarea
                value={f.text}
                onChange={e => set("text", e.target.value)}
                placeholder="Paste watermarked text here…"
                style={{ minHeight: 140, fontFamily: T.font.mono, fontSize: T.font.sm }}
              />
            </Field>

            <div className="form-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[3] }}>
              <Field label="Seed">
                <FocusInput type="number" value={f.seed} onChange={e => set("seed", e.target.value)} />
              </Field>

              <Field label="Radix">
                <FocusSelect value={f.radix} onChange={e => set("radix", Number(e.target.value))}>
                  {RADIX_OPTS.map(r => <option key={r.v} value={r.v}>{r.v}</option>)}
                </FocusSelect>
              </Field>

              <Field label="Symbol Count" hint="From /generate response">
                <FocusInput type="number" value={f.symbol_count} onChange={e => set("symbol_count", Number(e.target.value))} />
              </Field>
            </div>

            <Field label="Model">
              <FocusSelect value={f.model_name} onChange={e => set("model_name", e.target.value)}>
                {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
              </FocusSelect>
            </Field>

            {/* Attack type legend */}
            <div style={{ ...S.cardInfo, fontSize: T.font.xs, lineHeight: 1.8, color: T.color.slate600 }}>
              <div style={{ fontWeight: T.font.semibold, color: T.color.primary, marginBottom: T.sp[1] }}>Attack types simulated:</div>
              <div> <strong>Random Replace</strong> — randomly swap X% of tokens with random vocab tokens</div>
              <div><strong>Word Swap</strong> — randomly swap adjacent word pairs</div>
              <div> <strong>Paraphrase</strong> — combined random replace + word swap</div>
            </div>
          </div>
        </div>

        {last && <InfoBanner msg="Pre-filled from last generation session" />}

        <PrimaryButton loading={loading} onClick={handleAttack}>
           Run Attack Simulation
        </PrimaryButton>
        <ErrorBox msg={error} />
      </div>

      {/* ── RIGHT: Results ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        {!result && <EmptyState  text="Paste watermarked text and run simulation" />}

        {result && (
          <>
            {/* Summary stats */}
            <div className="stats-row" style={{ display: "flex", gap: T.sp[3] }}>
              <StatCard
                label="Detection Threshold"
                value={`z > ${result.detection_threshold}`}
                color={T.color.primary}
              />
              <StatCard
                label="Scenarios Survived"
                value={`${survivedCount} / ${ATTACK_DEFS.length}`}
                color={survivedCount === 4 ? T.color.success : survivedCount > 0 ? T.color.accent : T.color.danger}
              />
            </div>

            {/* Z-score bars */}
            <div style={S.card}>
              <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[1] }}>Z-Score per Attack</div>
              <div style={{ fontSize: T.font.xs, color: T.color.slate500, marginBottom: T.sp[4] }}>
                Threshold: z &gt; {result.detection_threshold} · Green = detected · Red = evaded
              </div>
              {ATTACK_DEFS.map(a => (
                <AttackBar
                  key={a.zKey}
                  label={a.label}
                  emoji={a.emoji}
                  z={result[a.zKey]}
                  detected={result[a.okKey]}
                  maxZ={maxZ}
                />
              ))}
            </div>

            {/* Numeric comparison table */}
            <div style={S.card}>
              <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[3] }}>Detailed Z-Score Table</div>
              <table style={{ width: "100%", fontSize: T.font.sm }}>
                <thead>
                  <tr style={{ background: T.color.slate50 }}>
                    {["Attack", "Z-Score", "Δ from Original", "Status"].map(h => (
                      <th key={h} style={{ padding: `${T.sp[2]}px ${T.sp[3]}px`, textAlign: "left", color: T.color.slate500, fontWeight: T.font.semibold, borderBottom: `1px solid ${T.color.slate200}`, fontSize: T.font.xs }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ATTACK_DEFS.map(a => {
                    const z = result[a.zKey] ?? 0;
                    const delta = z - (result.z_original ?? 0);
                    return (
                      <tr key={a.zKey} style={{ borderBottom: `1px solid ${T.color.slate100}` }}>
                        <td style={{ padding: `${T.sp[2]}px ${T.sp[3]}px` }}>{a.emoji} {a.label}</td>
                        <td style={{ padding: `${T.sp[2]}px ${T.sp[3]}px`, fontFamily: T.font.mono, fontWeight: T.font.bold }}>{z.toFixed(4)}</td>
                        <td style={{ padding: `${T.sp[2]}px ${T.sp[3]}px`, fontFamily: T.font.mono, color: delta < 0 ? T.color.danger : T.color.success }}>
                          {a.zKey === "z_original" ? "—" : `${delta > 0 ? "+" : ""}${delta.toFixed(4)}`}
                        </td>
                        <td style={{ padding: `${T.sp[2]}px ${T.sp[3]}px` }}>
                          <Badge type={result[a.okKey] ? "success" : "danger"}>
                            {result[a.okKey] ? "✓ Detected" : "✗ Evaded"}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Summary callout */}
            <div style={summaryType === "success" ? S.cardSuccess : summaryType === "danger" ? S.cardDanger : S.cardWarning}>
              <div style={{ fontWeight: T.font.semibold, fontSize: T.font.base, marginBottom: summaryHint ? T.sp[1] : 0, color: summaryType === "success" ? T.color.success : summaryType === "danger" ? T.color.danger : T.color.accent }}>
                {summaryText}
              </div>
              {summaryHint && (
                <div style={{ fontSize: T.font.sm, color: T.color.slate600 }}>{summaryHint}</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
