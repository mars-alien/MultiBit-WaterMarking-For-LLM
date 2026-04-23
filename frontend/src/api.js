
// Enhanced API functions with blockchain watermarking support

const API_BASE = "http://localhost:8000";

// ═══════════════════════════════════════════════════════════════
// Standard Watermarking APIs
// ═══════════════════════════════════════════════════════════════

export const generateText = async (params) => {
  const response = await fetch(`${API_BASE}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return response.json();
};

export const decodeText = async (params) => {
  const response = await fetch(`${API_BASE}/decode`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return response.json();
};

export const evaluateWatermark = async (params) => {
  const response = await fetch(`${API_BASE}/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return response.json();
};

export const simulateAttack = async (params) => {
  const response = await fetch(`${API_BASE}/attack`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return response.json();
};

export const getVisualization = async (generationId) => {
  const response = await fetch(`${API_BASE}/visualize/${generationId}`);
  return response.json();
};

// ═══════════════════════════════════════════════════════════════
// NEW: Blockchain Watermarking APIs
// ═══════════════════════════════════════════════════════════════

export const generateBlockchain = async (params) => {
  const response = await fetch(`${API_BASE}/generate-blockchain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return response.json();
};

export const getBlockchainStats = async () => {
  const response = await fetch(`${API_BASE}/blockchain-performance`);
  return response.json();
};

// ═══════════════════════════════════════════════════════════════
// System APIs
// ═══════════════════════════════════════════════════════════════

export const getHealth = async () => {
  const response = await fetch(`${API_BASE}/health`);
  return response.json();
};

export const getPerformance = async () => {
  const response = await fetch(`${API_BASE}/performance`);
  return response.json();
};

export const getModels = async () => {
  const response = await fetch(`${API_BASE}/models`);
  return response.json();
};

// ═══════════════════════════════════════════════════════════════
// Utility Functions
// ═══════════════════════════════════════════════════════════════

export const formatReliability = (reliability) => {
  return `${(reliability * 100).toFixed(1)}%`;
};

export const formatDuration = (seconds) => {
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds.toFixed(1)}s`;
};

export const getReliabilityColor = (reliability) => {
  if (reliability >= 0.97) return "text-green-600";
  if (reliability >= 0.90) return "text-blue-600";
  if (reliability >= 0.80) return "text-yellow-600";
  return "text-red-600";
};

export const getLayerStatus = (layers) => {
  const completed = layers?.filter((layer) => !layer.includes("failed")).length || 0;
  const total = 3;
  return { completed, total };
};

// Backward-compatible aliases for existing pages
export const postGenerate = generateText;
export const postDecode = decodeText;
export const postEvaluate = evaluateWatermark;
export const postAttack = simulateAttack;
export const getVisualize = getVisualization;

// Existing session helpers used by the app
const SESSION_KEY = "wml_last_generation";

export function saveSession(data) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {}
}

export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
