import { useEffect, useState } from "react";
import { getModels } from "../api";
import { T, S, cx } from "../design-system";
import { Badge, Spinner } from "./UI";

export default function ModelDetails({ isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modelsData, setModelsData] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    let alive = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getModels();
        if (alive) setModelsData(data);
      } catch (e) {
        if (alive) setError(e?.message || "Failed to load model details");
      } finally {
        if (alive) setLoading(false);
      }
    };

    load();
    return () => {
      alive = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const models = modelsData?.models || {};
  const defaultModel = modelsData?.default_model;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(16, 35, 27, 0.45)",
        zIndex: T.z.modal,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: T.sp[4],
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={cx(S.cardLg, {
          width: "min(960px, 100%)",
          maxHeight: "85vh",
          overflow: "auto",
          padding: T.sp[6],
        })}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: T.sp[5],
          }}
        >
          <div>
            <div style={{ fontSize: T.font.xl, fontWeight: T.font.bold, color: T.color.navy }}>
              Model Specifications
            </div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate500, marginTop: T.sp[1] }}>
              Compare available text generation models and runtime tradeoffs.
            </div>
          </div>
          <button
            onClick={onClose}
            style={cx(S.btnSecondary, { padding: `${T.sp[1]}px ${T.sp[2]}px` })}
          >
            Close
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", gap: T.sp[2], color: T.color.slate600 }}>
            <Spinner size={16} />
            Loading model details...
          </div>
        ) : null}

        {error ? (
          <div style={{ ...S.cardDanger, color: T.color.danger, fontSize: T.font.sm }}>{error}</div>
        ) : null}

        {!loading && !error ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: T.sp[4] }}>
            {Object.entries(models).map(([id, m]) => (
              <div key={id} style={S.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[2] }}>
                  <div style={{ fontSize: T.font.lg, fontWeight: T.font.bold, color: T.color.navy }}>
                    {m?.name || id}
                  </div>
                  {id === defaultModel ? <Badge type="primary">Default</Badge> : null}
                </div>

                <div style={{ fontSize: T.font.sm, color: T.color.slate600, marginBottom: T.sp[3] }}>
                  {m?.description || "No description"}
                </div>

                <div style={{ display: "grid", gap: T.sp[1], fontSize: T.font.sm, color: T.color.slate700 }}>
                  <div><strong>Parameters:</strong> {m?.parameters || "-"}</div>
                  <div><strong>Memory:</strong> {m?.memory_usage || "-"}</div>
                  <div><strong>Speed:</strong> {m?.speed_rating || "-"}</div>
                  <div><strong>Quality:</strong> {m?.quality_rating || "-"}</div>
                  <div><strong>Best For:</strong> {m?.best_for || "-"}</div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
