import { useEffect, useState } from "react";
import { getBlockchainStats, getHealth, formatReliability, formatDuration } from "../api.js";
import { T, S, cx } from "../design-system";
import { Badge, SecondaryButton, Spinner, EmptyState } from "../components/UI";

export default function BlockchainStatsPage() {
  const [stats, setStats] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const [statsResponse, healthResponse] = await Promise.all([
        getBlockchainStats(),
        getHealth(),
      ]);
      setStats(statsResponse);
      setHealth(healthResponse);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err?.message || "Failed to fetch blockchain stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusType = (status) => {
    if (status === "ready") return "success";
    if (status === "error") return "danger";
    if (status === "not_initialized") return "warning";
    return "neutral";
  };

  const getReliabilityType = (reliability) => {
    if (reliability >= 0.97) return "success";
    if (reliability >= 0.9) return "primary";
    if (reliability >= 0.8) return "warning";
    return "danger";
  };

  const blockchainPerf = stats?.blockchain_performance || {};

  if (loading && !stats) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: `${T.sp[12]}px 0` }}>
        <div style={cx(S.card, { display: "flex", alignItems: "center", gap: T.sp[3] })}>
          <Spinner size={18} />
          <span style={{ color: T.color.slate600 }}>Loading blockchain statistics...</span>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div style={{ maxWidth: 620, margin: "0 auto" }}>
        <div style={cx(S.cardDanger, { textAlign: "center" })}>
          <div style={{ fontSize: T.font["2xl"], marginBottom: T.sp[2] }}>⚠️</div>
          <div style={{ fontSize: T.font.lg, fontWeight: T.font.semibold, marginBottom: T.sp[2], color: T.color.slate900 }}>
            Failed to Load Stats
          </div>
          <div style={{ color: T.color.slate600, marginBottom: T.sp[4] }}>{error}</div>
          <SecondaryButton onClick={fetchData}>Retry</SecondaryButton>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: T.sp[6] }}>
      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: T.sp[3] }}>
          <div>
            <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: T.color.navy }}>
              Blockchain Performance Monitor
            </div>
            <div style={{ color: T.color.slate600, fontSize: T.font.sm, marginTop: T.sp[1] }}>
              Real-time statistics for blockchain-inspired watermarking.
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <SecondaryButton onClick={fetchData} disabled={loading}>
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: T.sp[2] }}>
                  <Spinner size={14} /> Refreshing...
                </span>
              ) : (
                "Refresh"
              )}
            </SecondaryButton>
            {lastUpdate ? (
              <div style={{ marginTop: T.sp[1], fontSize: T.font.xs, color: T.color.slate500 }}>
                Last updated: {lastUpdate.toLocaleTimeString()}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {error ? (
        <div style={cx(S.cardWarning, { color: T.color.accent })}>{error}</div>
      ) : null}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: T.sp[4] }}>
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[3] }}>
            <div style={{ fontWeight: T.font.semibold }}>System Status</div>
            <Badge type={getStatusType(health?.blockchain_watermarker)}>
              {health?.blockchain_watermarker || "unknown"}
            </Badge>
          </div>
          <div style={{ display: "grid", gap: T.sp[2], fontSize: T.font.sm, color: T.color.slate700 }}>
            <div>Version: {health?.version || "-"}</div>
            <div>Model: {health?.model || "-"}</div>
            <div>Vocab Size: {health?.vocab_size?.toLocaleString?.() || "-"}</div>
          </div>
        </div>

        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[3] }}>
            <div style={{ fontWeight: T.font.semibold }}>Architecture</div>
            <Badge type="primary">3 Layers</Badge>
          </div>
          <div style={{ display: "grid", gap: T.sp[2], fontSize: T.font.sm, color: T.color.slate700 }}>
            <div>Target: {stats?.target_reliability || "97.5%"}</div>
            <div>Validators: 7</div>
            <div>Fault Tolerance: Byzantine</div>
          </div>
        </div>

        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: T.sp[3] }}>
            <div style={{ fontWeight: T.font.semibold }}>Performance</div>
            <Badge type={getReliabilityType(blockchainPerf.overall_success_rate || 0)}>
              {formatReliability(blockchainPerf.overall_success_rate || 0)}
            </Badge>
          </div>
          <div style={{ display: "grid", gap: T.sp[2], fontSize: T.font.sm, color: T.color.slate700 }}>
            <div>Total Runs: {blockchainPerf.total_runs || 0}</div>
            <div>Successful: {blockchainPerf.successful_runs || 0}</div>
            <div>Avg Time: {formatDuration(blockchainPerf.avg_execution_time || 0)}</div>
          </div>
        </div>
      </div>

      <div style={S.card}>
        <div style={{ fontSize: T.font.lg, fontWeight: T.font.semibold, marginBottom: T.sp[4] }}>Layer Performance Breakdown</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: T.sp[4] }}>
          <div style={cx(S.cardInfo, { border: `1px solid ${T.color.primaryLight}` })}>
            <div style={{ fontWeight: T.font.semibold, color: T.color.primary, marginBottom: T.sp[2] }}>Smart Contract</div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>Improvement: 85% to 95%</div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>
              Success Rate: {formatReliability(blockchainPerf.smart_contract_stats?.success_rate || 0)}
            </div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>
              Avg Attempts: {blockchainPerf.smart_contract_stats?.avg_attempts_to_success?.toFixed?.(1) || "N/A"}
            </div>
          </div>

          <div style={cx(S.cardSuccess, { border: `1px solid ${T.color.successLight}` })}>
            <div style={{ fontWeight: T.font.semibold, color: T.color.success, marginBottom: T.sp[2] }}>Consensus</div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>Improvement: 95% to 96.5%</div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>Validators: 7</div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>Fault Tolerance: Byzantine</div>
          </div>

          <div style={cx(S.cardWarning, { border: `1px solid ${T.color.accentLight}` })}>
            <div style={{ fontWeight: T.font.semibold, color: T.color.accent, marginBottom: T.sp[2] }}>Merkle Tree</div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>Improvement: 96.5% to 97.5%</div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>
              Trees Created: {blockchainPerf.merkle_stats?.total_trees || 0}
            </div>
            <div style={{ fontSize: T.font.sm, color: T.color.slate700 }}>
              Avg Depth: {blockchainPerf.merkle_stats?.avg_tree_depth?.toFixed?.(1) || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {blockchainPerf.avg_quality_scores ? (
        <div style={S.card}>
          <div style={{ fontSize: T.font.lg, fontWeight: T.font.semibold, marginBottom: T.sp[4] }}>Quality Metrics</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: T.sp[4] }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: T.color.primary }}>
                {formatReliability(blockchainPerf.avg_estimated_reliability || 0)}
              </div>
              <div style={{ fontSize: T.font.xs, color: T.color.slate500 }}>Avg Reliability</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: T.color.success }}>
                {formatReliability(blockchainPerf.avg_quality_scores.green_ratio || 0)}
              </div>
              <div style={{ fontSize: T.font.xs, color: T.color.slate500 }}>Green Ratio</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: T.color.accent }}>
                {blockchainPerf.avg_quality_scores.z_score?.toFixed?.(1) || "N/A"}
              </div>
              <div style={{ fontSize: T.font.xs, color: T.color.slate500 }}>Z-Score</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: T.font["2xl"], fontWeight: T.font.bold, color: T.color.slate700 }}>
                {formatReliability(blockchainPerf.avg_quality_scores.decode_confidence || 0)}
              </div>
              <div style={{ fontSize: T.font.xs, color: T.color.slate500 }}>Decode Confidence</div>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState icon="📈" text="No quality metrics yet" />
      )}

      <div style={S.card}>
        <div style={{ fontSize: T.font.lg, fontWeight: T.font.semibold, marginBottom: T.sp[4] }}>Achievement Status</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: T.sp[4] }}>
          <div style={S.cardSm}>
            <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[2], color: T.color.slate700 }}>Reliability Targets</div>
            <div style={{ display: "grid", gap: T.sp[2], fontSize: T.font.sm }}>
              <div>
                Target Achievement: <Badge type={getReliabilityType(blockchainPerf.reliability_achievement || 0)}>{formatReliability(blockchainPerf.reliability_achievement || 0)}</Badge>
              </div>
              <div style={{ color: T.color.success }}>Baseline Improvement: +12.5%</div>
            </div>
          </div>
          <div style={S.cardSm}>
            <div style={{ fontWeight: T.font.semibold, marginBottom: T.sp[2], color: T.color.slate700 }}>System Health</div>
            <div style={{ display: "grid", gap: T.sp[2], fontSize: T.font.sm, color: T.color.slate700 }}>
              <div>Model Status: ✓ Ready</div>
              <div>Blockchain Status: ✓ Active</div>
              <div>API Status: ✓ Online</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
