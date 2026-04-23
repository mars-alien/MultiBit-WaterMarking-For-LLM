/**
 * DecodePage.jsx
 * POST /decode — recover hidden message via majority-vote decoding.
 * Auto pre-fills from last generation session.
 */
import { useState, useEffect } from "react";
import { T, S, cx } from "../design-system";
import {
  Field, FocusInput, FocusTextarea, FocusSelect,
  ErrorBox, SectionTitle, InfoBanner, EmptyState,
  PrimaryButton, SecondaryButton, Badge, StatCard,
  MODELS, RADIX_OPTS,
} from "../components/UI";
import { postDecode } from "../api";

export default function DecodePage({ last }) {
  const [f, setF] = useState({
    text:         last?.generated_text ?? "",
    seed:         last?.seed           ?? 42,
    radix:        last?.radix          ?? 4,
    bit_length:   last?.bit_length     ?? 0,
    symbol_count: last?.symbol_count   ?? 0,
    model_name:   last?.model          ?? "gpt2",
    aes_key:      "",
    secret_key:   "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");

  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    if (last?.generated_text) {
      setF(prev => ({
        ...prev,
        text:         last.generated_text,
        seed:         last.seed         ?? prev.seed,
        radix:        last.radix        ?? prev.radix,
        bit_length:   last.bit_length   ?? prev.bit_length,
        symbol_count: last.symbol_count ?? prev.symbol_count,
        model_name:   last.model        ?? prev.model_name,
      }));
    }
  }, [last]);

  const handleDecode = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await postDecode({ ...f, redundancy: 1 });
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-two-col page-decode" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[6], alignItems: "start" }}>

      {/* ── LEFT: Form ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        <div style={S.card}>
          <SectionTitle  title="Decode Watermark" sub="Recover the hidden message via majority-vote decoding" />

          <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
            <Field label="Watermarked Text" hint="Must include full text: prompt + generated output">
              <FocusTextarea
                value={f.text}
                onChange={e => set("text", e.target.value)}
                placeholder="Paste the full watermarked text here (prompt + generated)…"
                style={{ minHeight: 130, fontFamily: T.font.mono, fontSize: T.font.sm }}
              />
            </Field>

            {last?.generated_text && (
              <button
                onClick={() => set("text", last.generated_text)}
                style={{
                  fontSize: T.font.xs,
                  color: T.color.primary,
                  background: T.color.primaryLight,
                  border: `1px solid ${T.color.primary}`,
                  borderRadius: T.r.md,
                  padding: `${T.sp[1]}px ${T.sp[3]}px`,
                  cursor: "pointer",
                  alignSelf: "flex-start",
                }}
              >
                ↩ Use Last Generated Text ({last.generated_text?.length} chars)
              </button>
            )}

            <div className="form-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[3] }}>
              <Field label="Seed">
                <FocusInput type="number" value={f.seed} onChange={e => set("seed", e.target.value)} />
              </Field>

              <Field label="Radix">
                <FocusSelect value={f.radix} onChange={e => set("radix", Number(e.target.value))}>
                  {RADIX_OPTS.map(r => <option key={r.v} value={r.v}>{r.v}</option>)}
                </FocusSelect>
              </Field>

              <Field label="Bit Length" hint="From /generate response">
                <FocusInput type="number" value={f.bit_length} onChange={e => set("bit_length", e.target.value)} />
              </Field>

              <Field label="Symbol Count" hint="From /generate response">
                <FocusInput type="number" value={f.symbol_count} onChange={e => set("symbol_count", e.target.value)} />
              </Field>

              <Field label="Model">
                <FocusSelect value={f.model_name} onChange={e => set("model_name", e.target.value)}>
                  {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                </FocusSelect>
              </Field>

              <Field label="AES Key" hint="Only if message was encrypted">
                <FocusInput type="password" value={f.aes_key} onChange={e => set("aes_key", e.target.value)} placeholder="optional" />
              </Field>

              <Field label="Secret Key (F2)" hint="Must match key used at generation">
                <FocusInput type="password" value={f.secret_key} onChange={e => set("secret_key", e.target.value)} placeholder="optional" />
              </Field>
            </div>
          </div>
        </div>

        {last && (
          <InfoBanner msg={`Pre-filled from last generation — ID: ${last.generation_id?.slice(0, 8)}`} />
        )}

        <PrimaryButton loading={loading} onClick={handleDecode}>
          Decode Message
        </PrimaryButton>
        <ErrorBox msg={error} />
      </div>

      {/* ── RIGHT: Result ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        {!result && <EmptyState  text="Paste watermarked text and click Decode" />}

        {result && (
          <>
            {/* Recovered message hero */}
            <div style={S.cardSuccess}>
              <div style={{ fontSize: T.font.xs, fontWeight: T.font.semibold, color: T.color.success, marginBottom: T.sp[2], textTransform: "uppercase", letterSpacing: "0.08em" }}>
                 Recovered Message
              </div>
              <div style={{ fontSize: T.font["4xl"], fontWeight: T.font.bold, color: T.color.navy, wordBreak: "break-all", fontFamily: T.font.mono, lineHeight: 1.2 }}>
                {result.recovered_message}
              </div>
              <div style={{ marginTop: T.sp[3], display: "flex", gap: T.sp[5], fontSize: T.font.sm, color: T.color.slate600 }}>
                <span>Mode: <strong>{result.decoding_mode}</strong></span>
                <span>
                  Avg Confidence:{" "}
                  <strong style={{ color: result.avg_confidence > 0.7 ? T.color.success : T.color.accent }}>
                    {((result.avg_confidence ?? 0) * 100).toFixed(1)}%
                  </strong>
                </span>
              </div>
            </div>

            {/* Confidence bar */}
            <div style={S.cardSm}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: T.font.sm, marginBottom: T.sp[2], color: T.color.slate700 }}>
                <span>Average confidence</span>
                <span style={{ fontWeight: T.font.bold }}>
                  {((result.avg_confidence ?? 0) * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ height: 10, background: T.color.slate100, borderRadius: T.r.full, overflow: "hidden" }}>
                <div style={{
                  height:       "100%",
                  width:        `${(result.avg_confidence ?? 0) * 100}%`,
                  background:   result.avg_confidence > 0.7 ? T.color.success : T.color.accent,
                  borderRadius: T.r.full,
                  transition:   "width 0.5s ease",
                }} />
              </div>
            </div>

            {/* Per-symbol confidence grid */}
            {result.per_symbol_confidence?.length > 0 && (
              <div style={S.card}>
                <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[3], fontSize: T.font.base }}>
                  Per-Symbol Confidence
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: T.sp[2] }}>
                  {result.per_symbol_confidence.map((c, i) => {
                    const bg = c > 0.65 ? T.color.successLight : c > 0.4 ? T.color.accentLight : T.color.dangerLight;
                    const fc = c > 0.65 ? T.color.success       : c > 0.4 ? T.color.accent       : T.color.danger;
                    return (
                      <div key={i} style={{ textAlign: "center", padding: `${T.sp[2]}px ${T.sp[3]}px`, background: bg, borderRadius: T.r.md, minWidth: 44 }}>
                        <div style={{ fontWeight: T.font.bold, fontFamily: T.font.mono, fontSize: T.font.sm, color: T.color.navy }}>
                          {result.recovered_symbols?.[i] ?? i}
                        </div>
                        <div style={{ fontSize: T.font.xs, color: fc, fontWeight: T.font.semibold }}>
                          {(c * 100).toFixed(0)}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Copy result */}
          <div style={{ display: "flex", gap: T.sp[3] }}>
            <SecondaryButton style={{ flex: 1 }} onClick={() => navigator.clipboard.writeText(result.recovered_message)}>
                Copy Recovered Message
            </SecondaryButton>
       
    </div>
          </>
        )}
      </div>
    </div>
  );
}
