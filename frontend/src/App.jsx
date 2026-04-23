import { useState } from "react";
import { T, S, cx } from "./design-system";
import { HealthBanner } from "./components/UI";
import { loadSession } from "./api";

import GeneratePage  from "./pages/GeneratePage";
import DecodePage    from "./pages/DecodePage";
import EvaluatePage  from "./pages/EvaluatePage";
import AttackPage    from "./pages/AttackPage";
import VisualizePage from "./pages/VisualizePage";
import BlockchainGeneratePage from "./pages/BlockchainGeneratePage";
import BlockchainStatsPage from "./pages/BlockchainStatsPage";


const TABS = [
  { id: "generate",  label: "Generate"  },
  { id: "decode",    label: " Decode"    },
  { id: "evaluate",  label: " Evaluate"  },
  { id: "attack",    label: " Attack"    },
  { id: "visualize", label: " Visualize" },
  { id: "blockchain-generate", label: "🔗 Blockchain" },
  { id: "blockchain-stats",    label: "📊 Stats" },
];



export default function App() {
  const [page, setPage]           = useState("generate");
  const [lastResult, setLastResult] = useState(() => loadSession());
  const isNarrow = typeof window !== "undefined" ? window.innerWidth <= 1100 : false;

  const handleResult = (data) => {
    setLastResult(data);
   
  };

  return (
    <div style={{ minHeight: "100vh", background: "transparent", fontFamily: T.font.family, color: T.color.slate900 }}>

      <nav style={{
        background:    `linear-gradient(180deg, ${T.color.primaryMuted} 0%, ${T.color.slate100} 62%, ${T.color.primaryLight} 100%)`,
        borderBottom:  `1px solid ${T.color.slate300}`,
        backdropFilter: "saturate(120%) blur(3px)",
        position:      "sticky",
        top:           0,
        zIndex:        T.z.dropdown,
        boxShadow:     T.sh.md,
      }}>
        <div className="app-nav-inner" style={{
          maxWidth:       1340,
          margin:         "0 auto",
          padding:        `0 ${T.sp[6]}px`,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "space-between",
          minHeight:      58,
          height:         "auto",
          rowGap:         T.sp[2],
          flexWrap:       "wrap",
        }}>
          {/* Logo */}
          <div className="app-brand" style={{ display: "flex", alignItems: "center", gap: T.sp[3], minWidth: 0 }}>
            <div style={{
              width:          34,
              height:         34,
              background:     `linear-gradient(135deg, ${T.color.primary}, ${T.color.primaryHover})`,
              borderRadius:   T.r.md,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "center",
              color:          T.color.white,
              fontWeight:     T.font.bold,
              fontSize:       T.font.lg,
              boxShadow:      T.sh.teal,
              flexShrink:     0,
            }}>
              W
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="app-brand-title" style={{ fontSize: T.font.lg, fontWeight: T.font.bold, color: T.color.navy, lineHeight: 1.15 }}>
                MultiBit Watermarking for LLM
              </div>
              <div className="app-brand-subtitle" style={{ fontSize: T.font.xs, color: T.color.slate400 }}>
                 Statistical LLM Watermarking
              </div>
            </div>
          </div>

          {/* Tab bar */}
          <div className="app-tabs" style={{
            display:      "flex",
            gap:          T.sp[1],
            background:   T.color.slate100,
            borderRadius: T.r.lg,
            padding:      T.sp[1],
            flexWrap:     "wrap",
          }}>
            {TABS.map(tab => {
              const active = page === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setPage(tab.id)}
                  style={cx(
                    active ? S.btnTabActive : S.btnTab,
                    { transition: T.transition.fast }
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Health indicator */}
          <div className="app-session" style={{ display: "flex", alignItems: "center", gap: T.sp[3], minWidth: isNarrow ? 0 : 160, justifyContent: "flex-end" }}>
            <HealthBanner compact />
          </div>
        </div>
      </nav>

      {/* ── Main content ── */}
      <main className="app-main" style={{ maxWidth: 1340, margin: "0 auto", padding: `${T.sp[6]}px ${T.sp[6]}px ${T.sp[12]}px` }}>
        {/* Page render */}
        <div className="page-enter" key={page}>
          {page === "generate"  && <GeneratePage  onResult={handleResult} />}
          {page === "decode"    && <DecodePage    last={lastResult} />}
          {page === "evaluate"  && <EvaluatePage  />}
          {page === "attack"    && <AttackPage    last={lastResult} />}
          {page === "visualize" && <VisualizePage last={lastResult} />}
          {page === "blockchain-generate" && <BlockchainGeneratePage onResult={handleResult} />}
          {page === "blockchain-stats"    && <BlockchainStatsPage />}
        </div>
      </main>
    </div>
  );
}
