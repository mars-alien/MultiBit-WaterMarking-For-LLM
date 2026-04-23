/**
 * UI.jsx
 * Shared atomic components used across all pages.
 * All styles use design-system tokens (T, S, cx).
 */
import { useState } from "react";
import { T, S, cx } from "../design-system";

// ── Spinner ───────────────────────────────────────────────────
export function Spinner({ size = 16, color = T.color.primary }) {
  return (
    <div
      style={{
        width:        size,
        height:       size,
        border:       `2px solid ${T.color.primaryLight}`,
        borderTop:    `2px solid ${color}`,
        borderRadius: "50%",
        animation:    "spin 0.75s linear infinite",
        flexShrink:   0,
      }}
    />
  );
}

// ── Badge ─────────────────────────────────────────────────────
const BADGE_VARIANTS = {
  success: { background: T.color.successLight, color: T.color.success },
  danger:  { background: T.color.dangerLight,  color: T.color.danger  },
  warning: { background: T.color.accentLight,  color: T.color.accent  },
  primary: { background: T.color.primaryLight, color: T.color.primary },
  neutral: { background: T.color.slate100,     color: T.color.slate600 },
};

export function Badge({ type = "neutral", children, style = {} }) {
  return (
    <span style={cx(S.badge, BADGE_VARIANTS[type] ?? BADGE_VARIANTS.neutral, style)}>
      {children}
    </span>
  );
}

// ── Field wrapper (label + hint + children) ───────────────────
export function Field({ label, hint, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: T.sp[1] }}>
      {label && <label style={S.label}>{label}</label>}
      {children}
      {hint && <div style={S.hint}>{hint}</div>}
    </div>
  );
}

// ── FocusInput — input that shows focus ring on focus ─────────
export function FocusInput({ style: extraStyle = {}, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      style={cx(S.input, focused && S.inputFocus, extraStyle)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...props}
    />
  );
}

// ── FocusTextarea ─────────────────────────────────────────────
export function FocusTextarea({ style: extraStyle = {}, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      style={cx(S.textarea, focused && S.inputFocus, extraStyle)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...props}
    />
  );
}

// ── FocusSelect ───────────────────────────────────────────────
export function FocusSelect({ children, style: extraStyle = {}, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <select
      style={cx(S.select, focused && S.inputFocus, extraStyle)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...props}
    >
      {children}
    </select>
  );
}

// ── ErrorBox ──────────────────────────────────────────────────
export function ErrorBox({ msg }) {
  if (!msg) return null;
  return (
    <div style={cx(S.calloutDanger, { fontSize: T.font.sm, fontWeight: T.font.medium })}>
      ⚠ {msg}
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ label, value, color, sub }) {
  return (
    <div style={{ ...S.card, textAlign: "center", padding: `${T.sp[4]}px`, flex: 1, minWidth: 90 }}>
      <div style={{ fontSize: T.font.xs, color: T.color.slate500, marginBottom: T.sp[1], fontWeight: T.font.medium }}>
        {label}
      </div>
      <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: color ?? T.color.slate900, lineHeight: 1.1 }}>
        {value ?? "—"}
      </div>
      {sub && (
        <div style={{ fontSize: T.font.xs, color: T.color.slate400, marginTop: 2 }}>{sub}</div>
      )}
    </div>
  );
}

// ── SectionTitle ──────────────────────────────────────────────
export function SectionTitle({ icon, title, sub }) {
  return (
    <div style={{ marginBottom: T.sp[5] }}>
      <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: T.color.navy, display: "flex", alignItems: "center", gap: T.sp[2] }}>
        {icon && <span>{icon}</span>}
        {title}
      </div>
      {sub && <div style={S.subtitle}>{sub}</div>}
    </div>
  );
}

// ── InfoBanner (teal callout) ─────────────────────────────────
export function InfoBanner({ msg }) {
  return (
    <div style={cx(S.calloutInfo, { fontSize: T.font.sm, color: T.color.primary, fontWeight: T.font.medium, display: "flex", alignItems: "center", gap: T.sp[2] })}>
      ✓ {msg}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────
export function EmptyState({ icon, text }) {
  return (
    <div style={{ ...S.card, textAlign: "center", padding: `${T.sp[12]}px ${T.sp[6]}px`, color: T.color.slate400 }}>
      <div style={{ fontSize: 44, marginBottom: T.sp[3] }}>{icon}</div>
      <div style={{ fontSize: T.font.md, fontWeight: T.font.medium, color: T.color.slate500 }}>{text}</div>
      <div style={{ fontSize: T.font.sm, marginTop: T.sp[1] }}>Results will appear here</div>
    </div>
  );
}

// ── PrimaryButton with loading state ──────────────────────────
export function PrimaryButton({ loading, children, style: extra = {}, ...props }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      style={cx(S.btnPrimary, { width: "100%", paddingTop: T.sp[3], paddingBottom: T.sp[3] }, hov && !loading && S.btnPrimaryHover, loading && { opacity: 0.8, cursor: "not-allowed" }, extra)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={loading}
      {...props}
    >
      {loading ? <><Spinner size={15} color={T.color.white} /> Loading…</> : children}
    </button>
  );
}

// ── SecondaryButton ───────────────────────────────────────────
export function SecondaryButton({ children, style: extra = {}, ...props }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      style={cx(S.btnSecondary, hov && { background: T.color.slate50, borderColor: T.color.slate400 }, extra)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      {...props}
    >
      {children}
    </button>
  );
}

// ── TokenTable — reusable for eval + visualize ─────────────────
export function TokenTable({ rows = [], maxRows }) {
  const data = maxRows ? rows.slice(0, maxRows) : rows;
  const COLS = [
    { key: "step",              label: "Step",      fmt: v => v },
    { key: "position",          label: "Pos",       fmt: v => v },
    { key: "symbol",            label: "Sym",       fmt: v => <strong style={{ color: T.color.navy }}>{v}</strong> },
    { key: "effective_delta",   label: "δ_eff",     fmt: v => v?.toFixed(2) ?? "—" },
    { key: "entropy_before",    label: "Entropy",   fmt: v => v?.toFixed(3) ?? "—" },
    { key: "entropy_ratio",     label: "E.Ratio",   fmt: v => v?.toFixed(3) ?? "—" },
    { key: "top_prob_before",   label: "P↑(top)",   fmt: v => v?.toFixed(4) ?? "—" },
    { key: "top_prob_after",    label: "P↓(top)",   fmt: v => v?.toFixed(4) ?? "—" },
    { key: "in_colorlist",      label: "In List",   fmt: v => <span style={{ fontWeight: T.font.bold, color: v ? T.color.success : T.color.danger }}>{v ? "✓" : "✗"}</span> },
    { key: "green_ratio_so_far",label: "Green%",    fmt: v => v != null ? `${(v * 100).toFixed(1)}%` : "—" },
  ];

  const thStyle = {
    padding:     `${T.sp[2]}px ${T.sp[3]}px`,
    textAlign:   "left",
    color:       T.color.slate500,
    fontWeight:  T.font.semibold,
    fontSize:    T.font.xs,
    borderBottom:`1px solid ${T.color.slate200}`,
    whiteSpace:  "nowrap",
    background:  T.color.slate50,
    position:    "sticky",
    top:         0,
  };
  const tdStyle = { padding: `${T.sp[1]}px ${T.sp[3]}px`, fontSize: T.font.xs, fontFamily: T.font.mono };

  return (
    <div style={{ overflowX: "auto", maxHeight: 420, overflowY: "auto", border: `1px solid ${T.color.slate200}`, borderRadius: T.r.md }}>
      <table style={{ width: "100%" }}>
        <thead>
          <tr>{COLS.map(c => <th key={c.key} style={thStyle}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${T.color.slate100}`, background: row.in_colorlist ? T.color.successMuted : "transparent" }}>
              {COLS.map(c => <td key={c.key} style={tdStyle}>{c.fmt(row[c.key])}</td>)}
            </tr>
          ))}
          {data.length === 0 && (
            <tr><td colSpan={COLS.length} style={{ padding: T.sp[6], textAlign: "center", color: T.color.slate400 }}>No data</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ── GreenRatioChart ───────────────────────────────────────────
export function GreenRatioChart({ tokenLog = [] }) {
  if (!tokenLog.length) return null;
  return (
    <div style={S.card}>
      <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[3] }}>
        Green Token Ratio Over Time{" "}
        <span style={{ fontWeight: T.font.regular, color: T.color.slate500, fontSize: T.font.sm }}>(γ=0.5 target)</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 1, height: 70 }}>
        {tokenLog.map((row, i) => {
          const r = row.green_ratio_so_far ?? 0;
          return (
            <div
              key={i}
              title={`Step ${row.step}: ${r.toFixed(3)}`}
              style={{
                flex:         1,
                background:   r > 0.5 ? T.color.success : T.color.danger,
                borderRadius: `${T.r.sm}px ${T.r.sm}px 0 0`,
                height:       `${Math.min(100, r * 100)}%`,
                minWidth:     1,
                opacity:      0.75,
              }}
            />
          );
        })}
      </div>
      <div style={{ height: 1, background: T.color.slate300, margin: `0 0 ${T.sp[1]}px` }} />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: T.font.xs, color: T.color.slate400 }}>
        <span>Step 0</span>
        <span style={{ color: T.color.primary }}>— γ=0.5 threshold</span>
        <span>Step {tokenLog.length}</span>
      </div>
    </div>
  );
}

// ── HealthBanner ──────────────────────────────────────────────
import { getHealth } from "../api";

export function HealthBanner({ compact = false }) {
  const [status, setStatus]   = useState(null);
  const [checking, setChecking] = useState(true);

  useState(() => {
    getHealth()
      .then(d => { setStatus(d); setChecking(false); })
      .catch(() => { setStatus({ error: true }); setChecking(false); });
  });

  if (checking) {
    if (compact) {
      return (
        <div style={{ fontSize: T.font.xs, color: T.color.slate600, display: "flex", alignItems: "center", gap: T.sp[2], whiteSpace: "nowrap" }}>
          <Spinner size={11} />
          <span>Connecting...</span>
        </div>
      );
    }
    return (
      <div style={{ background: T.color.slate100, borderRadius: T.r.md, padding: `${T.sp[2]}px ${T.sp[4]}px`, fontSize: T.font.sm, color: T.color.slate500, display: "flex", alignItems: "center", gap: T.sp[2] }}>
        <Spinner size={13} /> Connecting to backend…
      </div>
    );
  }

  if (!status || status.error) {
    if (compact) {
      return (
        <div style={{ fontSize: T.font.xs, color: T.color.danger, display: "flex", alignItems: "center", gap: T.sp[2], whiteSpace: "nowrap" }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: T.color.danger, display: "inline-block", flexShrink: 0 }} />
          <span>Backend offline</span>
        </div>
      );
    }
    return (
      <div style={cx(S.calloutDanger, { fontSize: T.font.sm, fontWeight: T.font.medium, display: "flex", alignItems: "center", gap: T.sp[2] })}>
        <span>● Backend offline</span>
        <span style={{ fontWeight: T.font.regular }}>— start server at</span>
        <code style={{ fontFamily: T.font.mono, background: T.color.dangerLight, padding: "1px 5px", borderRadius: 4 }}>localhost:8000</code>
      </div>
    );
  }

  if (compact) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: T.sp[4], fontSize: T.font.xs, color: T.color.slate700, whiteSpace: "nowrap" }}>
        <span style={{ display: "flex", alignItems: "center", gap: T.sp[2] }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: T.color.success, display: "inline-block", flexShrink: 0 }} />
          <span>Online</span>
        </span>
        <span>Model: <strong style={{ color: T.color.slate800 }}>{status.model}</strong></span>
        <span>Vocab: <strong style={{ color: T.color.slate800 }}>{status.vocab_size?.toLocaleString()}</strong> tokens</span>
      </div>
    );
  }

  return (
    <div style={cx(S.calloutSuccess, { fontSize: T.font.sm, fontWeight: T.font.medium, display: "flex", alignItems: "center", gap: T.sp[6] })}>
      <span>● Online</span>
      <span style={{ color: T.color.slate600 }}>Model: <strong style={{ color: T.color.slate800 }}>{status.model}</strong></span>
      <span style={{ color: T.color.slate600 }}>Vocab: <strong style={{ color: T.color.slate800 }}>{status.vocab_size?.toLocaleString()}</strong> tokens</span>
    </div>
  );
}

// ── Shared constants ──────────────────────────────────────────
export const MODELS = ["gpt2", "distilgpt2", "gpt2-medium", "facebook/opt-125m"];

export const RADIX_OPTS = [
  { v: 2,  label: "2  (1 bit/sym)"  },
  { v: 4,  label: "4  (2 bits/sym)" },
  { v: 8,  label: "8  (3 bits/sym)" },
  { v: 16, label: "16 (4 bits/sym)" },
];
