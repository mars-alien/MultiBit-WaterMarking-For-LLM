import { useEffect, useState } from "react";
import { generateBlockchain, formatReliability, formatDuration } from "../api.js";
import { T, S, cx } from "../design-system";
import {
  Field,
  FocusInput,
  FocusTextarea,
  FocusSelect,
  ErrorBox,
  StatCard,
  EmptyState,
  SecondaryButton,
  Badge,
  Spinner,
} from "../components/UI";

export default function BlockchainGeneratePage({ onResult = () => {} }) {
  const [formData, setFormData] = useState({
    prompt: "The future of artificial intelligence is",
    message: "hello",
    radix: 4,
    seed: 42,
    delta: 5.0,
    max_new_tokens: 200,
    redundancy: 2,
    num_validators: 7,
    reliability_target: 0.975,
    model_name: "gpt2",
    adaptive: true,
    secret_key: "",
    encrypt: false,
    aes_key: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let interval;
    if (loading && startTime) {
      interval = setInterval(() => {
        setElapsedTime((Date.now() - startTime) / 1000);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [loading, startTime]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    setError("");
    setProgress("Initializing blockchain watermarker...");
    setStartTime(Date.now());
    setElapsedTime(0);

    const progressSteps = [
      "Layer 1: Smart Contract Quality Assurance...",
      "Layer 2: Byzantine Consensus Validation...",
      "Layer 3: Merkle Tree Verification...",
      "Finalizing ultra-reliable watermark...",
    ];

    let stepIndex = 0;
    const progressInterval = setInterval(() => {
      if (stepIndex < progressSteps.length) {
        setProgress(progressSteps[stepIndex]);
        stepIndex += 1;
      }
    }, 8000);

    try {
      const response = await generateBlockchain(formData);
      setProgress("Generation complete");
      setResult(response);
      onResult(response);
    } catch (e) {
      setError(e?.message || "Generation failed");
      setProgress("Generation failed");
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
    }
  };

  const getLayerTone = (layer) => {
    if (layer.includes("failed")) return "danger";
    if (layer.includes("smart")) return "primary";
    if (layer.includes("consensus")) return "success";
    if (layer.includes("merkle")) return "warning";
    return "neutral";
  };

  const layerLabel = (layer) => {
    if (layer.includes("smart")) return "Smart Contract";
    if (layer.includes("consensus")) return "Consensus";
    if (layer.includes("merkle")) return "Merkle Tree";
    return layer;
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: T.sp[6] }}>
      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: T.sp[3] }}>
          <div>
            <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: T.color.navy }}>
              Blockchain Watermarking
            </div>
            <div style={{ color: T.color.slate600, marginTop: T.sp[1], fontSize: T.font.sm }}>
              Ultra-reliable watermarking with 97.5% target reliability.
            </div>
          </div>
          <Badge type="success" style={{ fontSize: T.font.sm }}>
            Target {formatReliability(0.975)}
          </Badge>
        </div>

        <div style={{ marginTop: T.sp[4], display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: T.sp[3] }}>
          <div style={cx(S.cardInfo, { textAlign: "center", padding: T.sp[3] })}>
            <div style={{ fontWeight: T.font.semibold, color: T.color.primary }}>Smart Contract</div>
            <div style={{ fontSize: T.font.xs, color: T.color.slate600 }}>85% to 95%</div>
          </div>
          <div style={cx(S.cardSuccess, { textAlign: "center", padding: T.sp[3] })}>
            <div style={{ fontWeight: T.font.semibold, color: T.color.success }}>Consensus</div>
            <div style={{ fontSize: T.font.xs, color: T.color.slate600 }}>95% to 96.5%</div>
          </div>
          <div style={cx(S.cardWarning, { textAlign: "center", padding: T.sp[3] })}>
            <div style={{ fontWeight: T.font.semibold, color: T.color.accent }}>Merkle Tree</div>
            <div style={{ fontSize: T.font.xs, color: T.color.slate600 }}>96.5% to 97.5%</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[6], alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
          <div style={S.card}>
            <div style={{ fontSize: T.font.lg, fontWeight: T.font.semibold, marginBottom: T.sp[4], color: T.color.slate900 }}>
              Configuration
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
              <Field label="Prompt">
                <FocusTextarea
                  value={formData.prompt}
                  onChange={(e) => handleInputChange("prompt", e.target.value)}
                  rows={3}
                />
              </Field>

              <Field label="Secret Message">
                <FocusInput
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                />
              </Field>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[3] }}>
                <Field label="Radix">
                  <FocusSelect
                    value={formData.radix}
                    onChange={(e) => handleInputChange("radix", Number(e.target.value))}
                  >
                    <option value={2}>2 (1 bit/symbol)</option>
                    <option value={4}>4 (2 bits/symbol)</option>
                    <option value={8}>8 (3 bits/symbol)</option>
                    <option value={16}>16 (4 bits/symbol)</option>
                  </FocusSelect>
                </Field>

                <Field label="Delta (d)">
                  <FocusInput
                    type="number"
                    min="0.1"
                    max="15"
                    step="0.1"
                    value={formData.delta}
                    onChange={(e) => handleInputChange("delta", Number(e.target.value))}
                  />
                </Field>

                <Field label="Redundancy">
                  <FocusSelect
                    value={formData.redundancy}
                    onChange={(e) => handleInputChange("redundancy", Number(e.target.value))}
                  >
                    <option value={1}>1x (Standard)</option>
                    <option value={2}>2x (Recommended)</option>
                    <option value={3}>3x (Maximum)</option>
                  </FocusSelect>
                </Field>

                <Field label="Validators">
                  <FocusSelect
                    value={formData.num_validators}
                    onChange={(e) => handleInputChange("num_validators", Number(e.target.value))}
                  >
                    <option value={3}>3 (Fast)</option>
                    <option value={5}>5 (Balanced)</option>
                    <option value={7}>7 (Recommended)</option>
                    <option value={9}>9 (Maximum)</option>
                  </FocusSelect>
                </Field>

                <Field label="Max Tokens">
                  <FocusInput
                    type="number"
                    min="50"
                    max="500"
                    value={formData.max_new_tokens}
                    onChange={(e) => handleInputChange("max_new_tokens", Number(e.target.value))}
                  />
                </Field>

                <Field label="Seed">
                  <FocusInput
                    type="number"
                    value={formData.seed}
                    onChange={(e) => handleInputChange("seed", Number(e.target.value))}
                  />
                </Field>
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            style={cx(
              S.btnPrimary,
              {
                width: "100%",
                paddingTop: T.sp[3],
                paddingBottom: T.sp[3],
                background: loading
                  ? T.color.slate400
                  : "linear-gradient(135deg, #2563EB, #7C3AED)",
                cursor: loading ? "not-allowed" : "pointer",
              }
            )}
          >
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", gap: T.sp[2] }}>
                <Spinner size={15} color={T.color.white} />
                Generating... ({formatDuration(elapsedTime)})
              </span>
            ) : (
              "Generate with Blockchain Architecture"
            )}
          </button>

          {loading ? (
            <div style={cx(S.cardInfo, { padding: T.sp[3] })}>
              <div style={{ fontSize: T.font.sm, color: T.color.primary, marginBottom: T.sp[2] }}>
                {progress}
              </div>
              <div style={{ width: "100%", height: 8, background: T.color.primaryLight, borderRadius: T.r.full }}>
                <div
                  style={{
                    width: `${Math.min((elapsedTime / 45) * 100, 100)}%`,
                    height: 8,
                    borderRadius: T.r.full,
                    background: T.color.primary,
                    transition: "width 0.5s ease",
                  }}
                />
              </div>
            </div>
          ) : null}

          <ErrorBox msg={error} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: T.sp[4] }}>
          {!result ? (
            <EmptyState icon="🔗" text="Ready for Blockchain Generation" />
          ) : (
            <>
              <div style={{ display: "flex", gap: T.sp[3], flexWrap: "wrap" }}>
                <StatCard
                  label="Reliability"
                  value={formatReliability(result.estimated_reliability || 0)}
                  color={T.color.success}
                />
                <StatCard label="Z-Score" value={result.z_score?.toFixed(2) || "0.00"} color={T.color.primary} />
                <StatCard
                  label="Green Ratio"
                  value={formatReliability(result.green_ratio || 0)}
                  color={T.color.accent}
                />
                <StatCard
                  label="Time"
                  value={formatDuration(result.total_time || 0)}
                  color={T.color.slate700}
                />
              </div>

              <div style={S.card}>
                <div style={{ marginBottom: T.sp[3], fontWeight: T.font.semibold, color: T.color.slate900 }}>
                  Layers Completed
                </div>
                <div style={{ display: "flex", gap: T.sp[2], flexWrap: "wrap" }}>
                  {(result.layers_completed || []).map((layer, index) => (
                    <Badge key={index} type={getLayerTone(layer)}>
                      {layerLabel(layer)} {layer.includes("failed") ? "x" : "✓"}
                    </Badge>
                  ))}
                </div>
              </div>

              <div style={S.card}>
                <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[2], color: T.color.slate900 }}>
                  Generated Text
                </div>
                <div
                  style={cx(S.codeBlock, {
                    maxHeight: 220,
                    overflowY: "auto",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  })}
                >
                  {result.generated_text}
                </div>
                <div style={{ marginTop: T.sp[3], display: "flex", gap: T.sp[3] }}>
                  <SecondaryButton style={{ flex: 1 }} onClick={() => navigator.clipboard.writeText(result.generated_text || "")}>Copy Text</SecondaryButton>
                  <SecondaryButton style={{ flex: 1 }} onClick={() => navigator.clipboard.writeText(result.generation_id || "")}>Copy ID</SecondaryButton>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
