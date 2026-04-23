import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background:
      radial-gradient(1200px 700px at 8% -10%, rgba(187, 247, 208, 0.5), rgba(187, 247, 208, 0) 52%),
      radial-gradient(980px 620px at 92% 0%, rgba(220, 252, 231, 0.44), rgba(220, 252, 231, 0) 56%),
      radial-gradient(900px 560px at 52% 112%, rgba(209, 250, 229, 0.42), rgba(209, 250, 229, 0) 56%),
      linear-gradient(180deg, #f8fdf9 0%, #f5fbf7 52%, #eff8f2 100%);
    background-attachment: fixed;
    background-repeat: no-repeat;
    font-family: 'DM Sans', 'Segoe UI', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  #root { min-height: 100vh; }
  select, input, textarea, button { font-family: inherit; }
  table { border-collapse: collapse; }

  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: #e8f3ed; }
  ::-webkit-scrollbar-thumb { background: #b9cec6; border-radius: 9999px; }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position:  200% 0; }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.5; }
  }

  .page-enter { animation: fadeInUp 0.22s ease both; }

  @media (max-width: 1100px) {
    .app-nav-inner {
      padding-top: 10px !important;
      padding-bottom: 10px !important;
      align-items: flex-start !important;
      justify-content: flex-start !important;
      column-gap: 10px !important;
    }

    .app-brand {
      flex: 1 1 100% !important;
    }

    .app-tabs {
      flex: 1 1 auto !important;
      min-width: 0 !important;
    }

    .app-session {
      flex: 1 1 100% !important;
      justify-content: flex-start !important;
    }

    .page-two-col {
      grid-template-columns: 1fr !important;
      gap: 16px !important;
    }

    .stats-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }

    .stats-row {
      flex-wrap: wrap !important;
    }
  }

  @media (max-width: 760px) {
    .app-main {
      padding: 16px 12px 32px !important;
    }

    .app-nav-inner {
      padding-left: 12px !important;
      padding-right: 12px !important;
    }

    .app-brand-title {
      font-size: 18px !important;
      line-height: 1.2 !important;
      overflow-wrap: anywhere;
    }

    .app-brand-subtitle {
      font-size: 11px !important;
    }

    .form-two-col {
      grid-template-columns: 1fr !important;
    }

    .stats-grid {
      grid-template-columns: 1fr !important;
    }

    .visualize-load-row {
      flex-direction: column !important;
    }

    .visualize-load-row button {
      width: 100% !important;
    }
  }
`;

const styleEl = document.createElement("style");
styleEl.textContent = GLOBAL_CSS;
document.head.appendChild(styleEl);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
