/**
 * GeneratePage.jsx
 * POST /generate — embeding a secret message into LLM-generated text.
 */
import { useState } from "react";
import { T, S, cx } from "../design-system";
import {
  Field, FocusInput, FocusTextarea, FocusSelect,
  ErrorBox, StatCard, 
  EmptyState, PrimaryButton, SecondaryButton, Badge,
  MODELS, RADIX_OPTS,
} from "../components/UI";
import { postGenerate, saveSession } from "../api";

const DEFAULT = {
  prompt:         "The future of artificial intelligence is",
  message:        "hello",
  radix:          4,
  seed:           42,
  delta:          3.0,
  max_new_tokens: 600,
  adaptive:       true,
  encrypt:        false,
  aes_key:        "",
  secret_key:     "",
  model_name:     "gpt2",
  gamma:          0.5,
  redundancy:     1,
};



export default function GeneratePage({ onResult }) {
  const [f, setF]           = useState(DEFAULT);
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");

  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const handleGenerate = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await postGenerate(f);
      console.log("generated_text length:", data.generated_text?.length);
      console.log("generated_text preview:", data.generated_text?.slice(0, 100));
      setResult(data);
      onResult(data);
      saveSession(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-two-col page-generate" style={cx({ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: T.sp[6], alignItems: "start" })}>

      {/* ── LEFT: Config form ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        <div style={S.card}>
          
          <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
            <Field label="Prompt">
              <FocusTextarea
                value={f.prompt}
                onChange={e => set("prompt", e.target.value)}
                rows={3}
                style={{ minHeight: 72 }}
              />
            </Field>

            <Field label="Secret Message" hint="This message is embedded invisibly via logit biasing">
              <FocusInput value={f.message} onChange={e => set("message", e.target.value)} />
            </Field>

            {(() => {
              if (!f.message) return null;
              const bitsPerSymbol = Math.log2(f.radix);
              const estimatedSymbols = Math.ceil((f.message.length * 8) / bitsPerSymbol);
              const neededTokens = Math.min(1500, Math.max(200, Math.ceil(estimatedSymbols * 20 * 1.4)));
              const tooFew = f.max_new_tokens < neededTokens;
              const maxChars = Math.floor((f.max_new_tokens / (20 * 1.4)) * bitsPerSymbol / 8);

              return (
                <div style={{
                  padding: "8px 12px",
                  borderRadius: 6,
                  fontSize: 12,
                  border: `1px solid ${tooFew ? "#f9a825" : "#4caf50"}`,
                  background: tooFew ? "#fff8e1" : "#f1f8e9",
                  color: tooFew ? "#e65100" : "#2e7d32",
                }}>
                  {tooFew ? (
                    <>
                      ⚠ <strong>"{f.message}"</strong> needs ~{neededTokens} tokens
                      ({estimatedSymbols} symbols × 20 votes).
                      Auto-enforced by backend, but generation will take longer.
                    </>
                  ) : (
                    <>
                      ✓ Current token budget supports messages up to
                      <strong> ~{maxChars} characters</strong>.
                    </>
                  )}
                </div>
              );
            })()}

            <div className="form-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[3] }}>
              <Field label="Model">
                <FocusSelect value={f.model_name} onChange={e => set("model_name", e.target.value)}>
                  {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                </FocusSelect>
              </Field>

              <Field label="Radix (R)" hint={`${Math.log2(f.radix)} bits/symbol`}>
                <FocusSelect value={f.radix} onChange={e => set("radix", Number(e.target.value))}>
                  {RADIX_OPTS.map(r => <option key={r.v} value={r.v}>{r.label}</option>)}
                </FocusSelect>
              </Field>

              <Field label="Seed">
                <FocusInput type="number" value={f.seed} onChange={e => set("seed", e.target.value)} />
              </Field>

              <Field label="Delta (δ)" hint="Logit boost magnitude">
                <FocusInput type="number" step="0.5" min="0.5" value={f.delta} onChange={e => set("delta", e.target.value)} />
              </Field>

              <Field label="Max New Tokens" hint="Auto-enforced if too small">
                <FocusInput type="number" value={f.max_new_tokens} onChange={e => set("max_new_tokens", e.target.value)} />
              </Field>

              <Field label="Gamma (γ)" hint="Green list fraction">
                <FocusInput type="number" step="0.05" min="0.1" max="0.9" value={f.gamma} onChange={e => set("gamma", e.target.value)} />
              </Field>

              <Field label="Redundancy" hint="Embed symbol seq N times">
                <FocusInput type="number" min="1" value={f.redundancy} onChange={e => set("redundancy", e.target.value)} />
              </Field>

              <Field label="Secret Key (F2)" hint="Mixed into master seed via SHA-256">
                <FocusInput type="password" value={f.secret_key} onChange={e => set("secret_key", e.target.value)} placeholder="optional" />
              </Field>
            </div>

            {/* Toggle row */}
            <div style={{ display: "flex", gap: T.sp[6], padding: `${T.sp[3]}px ${T.sp[4]}px`, background: T.color.slate50, borderRadius: T.r.md, border: `1px solid ${T.color.slate200}` }}>
              {[
                { k: "adaptive", label: "Adaptive Gamma (F1)" },
                { k: "encrypt",  label: "AES-256 Encrypt (F?)" },
              ].map(({ k, label }) => (
                <label key={k} style={{ display: "flex", alignItems: "center", gap: T.sp[2], cursor: "pointer", fontSize: T.font.sm, color: T.color.slate700, userSelect: "none" }}>
                  <input
                    type="checkbox"
                    checked={f[k]}
                    onChange={e => set(k, e.target.checked)}
                    style={{ accentColor: T.color.primary, width: 14, height: 14 }}
                  />
                  {label}
                </label>
              ))}
            </div>

            {f.encrypt && (
              <Field label="AES Key" hint="Used to encrypt the message before embedding">
                <FocusInput type="password" value={f.aes_key} onChange={e => set("aes_key", e.target.value)} placeholder="Enter AES-256 key…" />
              </Field>
            )}
          </div>
        </div>

        <PrimaryButton loading={loading} onClick={handleGenerate}>
           Generate Watermarked Text
        </PrimaryButton>
        <ErrorBox msg={error} />
      </div>

      {/* ── RIGHT: Result ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
        {!result && <EmptyState text="Configure params and click Generate" />}

        {result && (
          <>
            {/* Metric row */}
            <div style={{ display: "flex", gap: T.sp[3], flexWrap: "wrap" }}>
              <StatCard
                label="Z-Score"
                value={result.z_score?.toFixed(3)}
                color={result.z_score > 4 ? T.color.success : T.color.accent}
                sub={result.z_score > 4 ? "✓ Detected" : "⚠ Weak"}
              />
              <StatCard label="Green Ratio"  value={result.green_ratio?.toFixed(3)}  color={T.color.primary} />
              <StatCard label="Mean Entropy" value={result.mean_entropy?.toFixed(2)} />
              <StatCard label="Tokens"       value={result.tokens_generated}          sub={`${result.elapsed_seconds?.toFixed(2)}s`} />
            </div>

            {/* Generated text card */}
            <div style={S.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[3] }}>
                <div style={{ fontWeight: T.font.semibold, color: T.color.slate900 }}>Generated Text</div>
                <div style={{ display: "flex", gap: T.sp[2] }}>
                  <Badge type={result.z_score > 4 ? "success" : "warning"}>
                    {result.z_score > 4 ? "✓ Watermarked" : "⚠ Weak signal"}
                  </Badge>
                  <Badge type="neutral" style={{ fontFamily: T.font.mono }}>
                    ID: {result.generation_id?.slice(0, 8)}
                  </Badge>
                </div>
              </div>

              <div style={cx(S.codeBlock, { maxHeight: 220, overflowY: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word" })}>
                {result.generated_text}
              </div>

              <div style={{ marginTop: T.sp[3], display: "flex", gap: T.sp[5], flexWrap: "wrap", fontSize: T.font.xs, color: T.color.slate500 }}>
                <span> {result.bit_length} bits · {result.symbol_count} symbols</span>
                <span> R={result.radix} · seed={result.seed}</span>
                <span> mean δ={result.mean_delta?.toFixed(3)}</span>
                <span> redundancy={result.redundancy ?? 1}</span>
              </div>
            </div>

            {/* Embedded symbols */}
            {result.symbols_embedded?.length > 0 && (
              <div style={S.cardSm}>
                <div style={{ fontSize: T.font.sm, fontWeight: T.font.semibold, color: T.color.slate700, marginBottom: T.sp[2] }}>
                  Embedded Symbols ({result.symbols_embedded.length})
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: T.sp[1] }}>
                  {result.symbols_embedded.slice(0, 80).map((s, i) => (
                    <span key={i} style={{ background: T.color.primaryLight, color: T.color.primary, borderRadius: T.r.sm, padding: `1px ${T.sp[2]}px`, fontSize: T.font.xs, fontFamily: T.font.mono, fontWeight: T.font.semibold }}>
                      {s}
                    </span>
                  ))}
                  {result.symbols_embedded.length > 80 && (
                    <span style={{ fontSize: T.font.xs, color: T.color.slate400 }}>
                      +{result.symbols_embedded.length - 80} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Copy actions */}
         <div style={{ display: "flex", gap: T.sp[3] }}>
            <SecondaryButton style={{ flex: 1 }} onClick={() => navigator.clipboard.writeText(result.generated_text)}>
               Copy Text
            </SecondaryButton>
              <SecondaryButton style={{ flex: 1 }} onClick={() => navigator.clipboard.writeText(result.generation_id)}>
                 Copy ID
              </SecondaryButton>
            
</div>
          </>
        )}
      </div>
    </div>
  );
}
