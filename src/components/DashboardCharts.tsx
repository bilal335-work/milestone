"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { formatMoney } from "@/lib/domain";
import SpotlightCard from "./reactbits/SpotlightCard";
import CountUp from "./reactbits/CountUp";
import AnimatedList from "./reactbits/AnimatedList";

export interface DeliverableBreakdown {
  approved: number;
  inReview: number;
  changes: number;
  draft: number;
  total: number;
}

export interface ProjectBarDatum {
  id: string;
  name: string;
  shortLabel: string;
  clientName: string;
  dueDate: string;
  done: number;
  remaining: number;
  total: number;
}

export interface TimelinePoint {
  id: string;
  label: string;
  sublabel: string;
  paidCents: number;
  openCents: number;
  approvedCount: number;
  activeCount: number;
}

export interface DashboardChartsProps {
  deliverables: DeliverableBreakdown;
  projectBars: ProjectBarDatum[];
  timeline: TimelinePoint[];
  unpaidCents: number;
  unpaidCount: number;
  paidCents: number;
  paidCount: number;
  totalBilledCents: number;
  projectCount: number;
  clientCount: number;
  isTeam: boolean;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export default function DashboardCharts({
  deliverables,
  projectBars,
  timeline,
  unpaidCents,
  unpaidCount,
  paidCents,
  totalBilledCents,
  projectCount,
  clientCount,
  isTeam,
}: DashboardChartsProps) {
  const [chartMode, setChartMode] = useState<"billing" | "delivery">("billing");

  const defaultPointIdx = timeline.reduce((bestIdx, pt, idx, arr) => {
    const curTotal = pt.paidCents + pt.openCents;
    const bestTotal = arr[bestIdx].paidCents + arr[bestIdx].openCents;
    return curTotal > bestTotal ? idx : bestIdx;
  }, 0);
  const [activeWaveIdx, setActiveWaveIdx] = useState<number>(defaultPointIdx);

  const defaultBarIdx = projectBars.reduce((bestIdx, b, idx, arr) => {
    return b.total > (arr[bestIdx]?.total ?? 0) ? idx : bestIdx;
  }, 0);
  const [activeBarIdx, setActiveBarIdx] = useState<number>(defaultBarIdx);

  const totalMilestones = projectBars.reduce((s, b) => s + b.total, 0);
  const doneMilestones = projectBars.reduce((s, b) => s + b.done, 0);
  const milestoneRatio =
    totalMilestones > 0 ? doneMilestones / totalMilestones : 0;
  const paidRatio = totalBilledCents > 0 ? paidCents / totalBilledCents : 0;
  const openRatio = totalBilledCents > 0 ? unpaidCents / totalBilledCents : 0;
  const approvalRatio =
    deliverables.total > 0 ? deliverables.approved / deliverables.total : 0;

  // Wave Area Chart (Row 2 Left)
  const wW = 640;
  const wH = 160;
  const wPadL = 24;
  const wPadR = 24;
  const wPadT = 18;
  const wPadB = 18;
  const wPlotW = wW - wPadL - wPadR;
  const wPlotH = wH - wPadT - wPadB;
  const wBaseY = wPadT + wPlotH;

  const waveVals = timeline.map((t) => (t.paidCents + t.openCents) / 100);
  const waveMax = Math.max(100, ...waveVals);
  const wavePts = waveVals.map((v, i) => ({
    x:
      waveVals.length === 1
        ? wPadL + wPlotW / 2
        : wPadL + (i / (waveVals.length - 1)) * wPlotW,
    y: wPadT + wPlotH - (v / waveMax) * (wPlotH - 18) - 8,
    v,
  }));
  const waveLine = buildSmoothPath(wavePts);
  const waveArea =
    wavePts.length > 0
      ? `${waveLine} L ${wavePts[wavePts.length - 1].x.toFixed(1)} ${wBaseY} L ${wavePts[0].x.toFixed(1)} ${wBaseY} Z`
      : "";
  const safeWaveIdx = Math.min(activeWaveIdx, Math.max(0, wavePts.length - 1));
  const activeWavePt = wavePts[safeWaveIdx];

  // Bar Chart (Row 2 Right)
  const maxBarTotal = Math.max(3, ...projectBars.map((p) => p.total));

  // Gauge Arc (Row 3 Left)
  const gaugeR = 52;
  const gaugeTrackUnits = 74;
  const gaugeTargetOffset = Number(
    (100 - gaugeTrackUnits * approvalRatio).toFixed(2),
  );

  // Dual Wave Chart (Row 3 Middle)
  const dW = 500;
  const dH = 100;
  const dPadL = 22;
  const dPadR = 22;
  const dPadT = 14;
  const dPadB = 22;
  const dPlotW = dW - dPadL - dPadR;
  const dPlotH = dH - dPadT - dPadB;

  const seriesA = timeline.map((t) =>
    chartMode === "billing" ? t.paidCents / 100 : t.approvedCount,
  );
  const seriesB = timeline.map((t) =>
    chartMode === "billing" ? t.openCents / 100 : t.activeCount,
  );
  const dMax = Math.max(1, ...seriesA, ...seriesB);
  const toDualPts = (vals: number[]) =>
    vals.map((v, i) => ({
      x:
        vals.length === 1
          ? dPadL + dPlotW / 2
          : dPadL + (i / (vals.length - 1)) * dPlotW,
      y: dPadT + dPlotH - (v / dMax) * (dPlotH - 10) - 4,
    }));
  const dPtsA = toDualPts(seriesA);
  const dPtsB = toDualPts(seriesB);
  const dLineA = buildSmoothPath(dPtsA);
  const dLineB = buildSmoothPath(dPtsB);
  const selectedDual = timeline[safeWaveIdx];

  return (
    <div className="dash-stack">
      {/* Row 1: 4 Architectural KPI Cards (ReactBits SpotlightCard + CountUp) */}
      <div className="kpi-grid-4">
        <SpotlightCard as="div" className="bento-card kpi-clean-card">
          <Link href="/invoices" className="kpi-clean-link">
            <div className="kpi-clean-head">
              <span className="kpi-clean-label">Total Billed</span>
              <span className="kpi-clean-ratio">
                {Math.round(paidRatio * 100)}% collected
              </span>
            </div>
            <div className="kpi-clean-value">
              <CountUp
                to={totalBilledCents / 100}
                prefix="£"
                decimals={2}
                duration={0.85}
              />
            </div>
            <div className="kpi-rail">
              <div
                className="kpi-rail-fill rail-forest"
                style={{
                  width: `${Math.max(4, Math.round(paidRatio * 100))}%`,
                  animationDelay: "80ms",
                }}
              />
            </div>
            <div className="kpi-clean-sub">
              {formatMoney(paidCents, "GBP")} paid so far
            </div>
          </Link>
        </SpotlightCard>

        <SpotlightCard as="div" className="bento-card kpi-clean-card">
          <Link href="/projects" className="kpi-clean-link">
            <div className="kpi-clean-head">
              <span className="kpi-clean-label">Active Projects</span>
              <span className="kpi-clean-ratio">
                {doneMilestones}/{totalMilestones} milestones
              </span>
            </div>
            <div className="kpi-clean-value">
              <CountUp to={projectCount} duration={0.65} />
            </div>
            <div className="kpi-rail">
              <div
                className="kpi-rail-fill rail-forest"
                style={{
                  width: `${Math.max(4, Math.round(milestoneRatio * 100))}%`,
                  animationDelay: "140ms",
                }}
              />
            </div>
            <div className="kpi-clean-sub">
              {isTeam
                ? `Across ${clientCount} ${clientCount === 1 ? "client" : "clients"}`
                : "In active delivery"}
            </div>
          </Link>
        </SpotlightCard>

        <SpotlightCard
          as="div"
          className="bento-card kpi-clean-card"
          spotlightColor="rgba(194, 58, 23, 0.065)"
        >
          <Link href="/invoices" className="kpi-clean-link">
            <div className="kpi-clean-head">
              <span className="kpi-clean-label">Outstanding</span>
              <span className="kpi-clean-ratio ratio-alert">
                {unpaidCount === 0
                  ? "Settled"
                  : `${unpaidCount} open`}
              </span>
            </div>
            <div className="kpi-clean-value value-alert">
              <CountUp
                to={unpaidCents / 100}
                prefix="£"
                decimals={2}
                duration={0.85}
              />
            </div>
            <div className="kpi-rail">
              <div
                className="kpi-rail-fill rail-accent"
                style={{
                  width: `${Math.max(4, Math.round(openRatio * 100))}%`,
                  animationDelay: "200ms",
                }}
              />
            </div>
            <div className="kpi-clean-sub">
              {unpaidCount === 0
                ? "All final files unlocked"
                : "Gating final file downloads"}
            </div>
          </Link>
        </SpotlightCard>

        <SpotlightCard as="div" className="bento-card kpi-clean-card">
          <Link href="/approvals" className="kpi-clean-link">
            <div className="kpi-clean-head">
              <span className="kpi-clean-label">Deliverables</span>
              <span className="kpi-clean-ratio">
                {deliverables.inReview} in review
              </span>
            </div>
            <div className="kpi-clean-value">
              <CountUp to={deliverables.total} duration={0.65} />
            </div>
            <div className="kpi-rail">
              <div
                className="kpi-rail-fill rail-forest"
                style={{
                  width: `${Math.max(4, Math.round(approvalRatio * 100))}%`,
                  animationDelay: "260ms",
                }}
              />
            </div>
            <div className="kpi-clean-sub">
              {deliverables.approved} approved · {deliverables.changes} changes
            </div>
          </Link>
        </SpotlightCard>
      </div>

      {/* Row 2: 2 Equal Wide Chart Cards */}
      <div className="mid-grid-2">
        <SpotlightCard className="bento-card" aria-label="Billing overview">
          <div className="bento-card-head">
            <h2 className="bento-title">Billing Overview</h2>
            {timeline[safeWaveIdx] && (
              <span className="bento-subtle mono">
                {formatMoney(
                  timeline[safeWaveIdx].paidCents +
                    timeline[safeWaveIdx].openCents,
                  "GBP",
                )}
              </span>
            )}
          </div>

          <div className="wave-wrap">
            <svg
              viewBox={`0 0 ${wW} ${wH}`}
              className="wave-svg"
              role="img"
              aria-label="Billing overview by project"
            >
              <defs>
                <linearGradient id="waveAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1e563f" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#1e563f" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="waveBandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1e563f" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#1e563f" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {activeWavePt && (
                <rect
                  x={activeWavePt.x - 24}
                  y={activeWavePt.y}
                  width="48"
                  height={Math.max(0, wBaseY - activeWavePt.y)}
                  rx="6"
                  fill="url(#waveBandGrad)"
                  className="wave-band"
                />
              )}

              {waveArea && (
                <path d={waveArea} fill="url(#waveAreaGrad)" className="area-rise" />
              )}
              {waveLine && (
                <path
                  d={waveLine}
                  pathLength={100}
                  fill="none"
                  stroke="#1e563f"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  className="area-stroke"
                />
              )}

              {activeWavePt && (
                <circle
                  cx={activeWavePt.x}
                  cy={activeWavePt.y}
                  r="5.5"
                  fill="#1e563f"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  className="area-dot"
                  style={{ animationDelay: "320ms" }}
                />
              )}
            </svg>

            <div className="wave-pills-row">
              {timeline.map((pt, idx) => (
                <button
                  key={pt.id}
                  type="button"
                  className={`wave-pill-btn${idx === safeWaveIdx ? " is-active" : ""}`}
                  onMouseEnter={() => setActiveWaveIdx(idx)}
                  onClick={() => setActiveWaveIdx(idx)}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard className="bento-card" aria-label="Milestone progress">
          <div className="bento-card-head">
            <h2 className="bento-title">Milestone Progress</h2>
            <div className="card-head-tools">
              <span className="bento-subtle mono">
                {doneMilestones}/{totalMilestones} done
              </span>
              {isTeam && (
                <Link
                  href="/projects"
                  className="card-tool-btn"
                  aria-label="New project"
                  title="New project"
                >
                  +
                </Link>
              )}
            </div>
          </div>

          {projectBars.length === 0 ? (
            <div className="bento-empty">No projects yet.</div>
          ) : (
            <div className="soft-bars-layout">
              <div className="soft-bars-yaxis" aria-hidden="true">
                <span>{maxBarTotal}</span>
                <span>{Math.ceil(maxBarTotal / 2)}</span>
                <span>0</span>
              </div>

              <div className="soft-bars-columns">
                {projectBars.map((bar, idx) => {
                  const pct = Math.max(18, (bar.total / maxBarTotal) * 100);
                  const isHighlighted = idx === activeBarIdx;
                  return (
                    <Link
                      key={bar.id}
                      href={`/projects/${bar.id}`}
                      className={`soft-bar-col${isHighlighted ? " is-active" : ""}`}
                      onMouseEnter={() => setActiveBarIdx(idx)}
                      title={`${bar.name}: ${bar.done}/${bar.total} milestones`}
                    >
                      <div className="soft-bar-track">
                        <div
                          className="soft-bar-pill bar-rise-anim"
                          style={{
                            height: `${pct}%`,
                            animationDelay: `${140 + idx * 100}ms`,
                          }}
                        />
                      </div>
                      <span className="soft-bar-label">{bar.shortLabel}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* Row 3: 3-Column Bottom Section */}
      <div className="bottom-grid-3">
        <SpotlightCard className="bento-card gauge-card" aria-label="Approval rate">
          <h2 className="bento-title">Approval Rate</h2>

          <div className="gauge-wrap">
            <svg
              viewBox="0 0 140 140"
              className="gauge-svg"
              role="img"
              aria-label={`${Math.round(approvalRatio * 100)}% deliverables approved`}
            >
              <circle
                cx="70"
                cy="70"
                r={gaugeR}
                pathLength={100}
                fill="none"
                stroke="#e5ebe4"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${gaugeTrackUnits} 100`}
                transform="rotate(138 70 70)"
              />
              <circle
                cx="70"
                cy="70"
                r={gaugeR}
                pathLength={100}
                fill="none"
                stroke="#1e563f"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="100"
                className="ring-sweep gauge-sweep"
                style={
                  {
                    "--ring-target": gaugeTargetOffset,
                    animationDelay: "260ms",
                  } as CSSProperties
                }
                transform="rotate(138 70 70)"
              />
            </svg>
            <div className="gauge-center">
              <span className="gauge-center-caption">Approved</span>
              <span className="gauge-center-val">
                <CountUp
                  to={Math.round(approvalRatio * 100)}
                  suffix="%"
                  duration={0.9}
                />
              </span>
            </div>
          </div>

          <p className="gauge-note">
            Client sign-offs completed across active deliverables.
          </p>

          <Link href="/approvals" className="btn btn-forest btn-full">
            Open approvals
          </Link>
        </SpotlightCard>

        <SpotlightCard className="bento-card dual-section" aria-label="Paid versus open">
          <div className="bento-card-head">
            <h2 className="bento-title">
              {chartMode === "billing" ? "Paid vs Open" : "Approved vs Active"}
            </h2>
            <div className="segmented-toggle" role="tablist" aria-label="Trend mode">
              <button
                type="button"
                role="tab"
                aria-selected={chartMode === "billing"}
                className={`seg-btn${chartMode === "billing" ? " is-active" : ""}`}
                onClick={() => setChartMode("billing")}
              >
                Billing
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={chartMode === "delivery"}
                className={`seg-btn${chartMode === "delivery" ? " is-active" : ""}`}
                onClick={() => setChartMode("delivery")}
              >
                Delivery
              </button>
            </div>
          </div>

          {selectedDual && (
            <div className="dual-pill-wrap">
              <span className="dual-pill mono">
                {selectedDual.label} ·{" "}
                {chartMode === "billing"
                  ? `${formatMoney(selectedDual.paidCents, "GBP")} paid / ${formatMoney(selectedDual.openCents, "GBP")} open`
                  : `${selectedDual.approvedCount} approved / ${selectedDual.activeCount} active`}
              </span>
            </div>
          )}

          <svg
            key={chartMode}
            viewBox={`0 0 ${dW} ${dH}`}
            className="dual-svg"
            role="img"
            aria-label="Comparison trend lines"
          >
            <line
              x1={dPadL}
              y1={dPadT + dPlotH / 2}
              x2={dW - dPadR}
              y2={dPadT + dPlotH / 2}
              stroke="var(--line)"
              strokeDasharray="3 4"
            />
            {dLineA && (
              <path
                d={dLineA}
                pathLength={100}
                fill="none"
                stroke="#1e563f"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="area-stroke"
              />
            )}
            {dLineB && (
              <path
                d={dLineB}
                pathLength={100}
                fill="none"
                stroke="#c23a17"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="area-stroke area-stroke-delayed"
              />
            )}
            {timeline.map((pt, i) => {
              const a = dPtsA[i];
              const b = dPtsB[i];
              const isSel = i === safeWaveIdx;
              return (
                <g
                  key={pt.id}
                  className="area-point-group"
                  onMouseEnter={() => setActiveWaveIdx(i)}
                  onClick={() => setActiveWaveIdx(i)}
                >
                  <circle
                    cx={a.x}
                    cy={a.y}
                    r={isSel ? 4.5 : 3}
                    fill="#ffffff"
                    stroke="#1e563f"
                    strokeWidth="2"
                  />
                  <circle
                    cx={b.x}
                    cy={b.y}
                    r={isSel ? 4.5 : 3}
                    fill="#ffffff"
                    stroke="#c23a17"
                    strokeWidth="2"
                  />
                  <text
                    x={a.x}
                    y={dH - 4}
                    textAnchor="middle"
                    className={`area-x-label${isSel ? " is-selected" : ""}`}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Clean hairline-divided status ledger (no nested cards-inside-cards) */}
          <div className="status-ledger">
            <div className="ledger-cell">
              <span className="ledger-label">Approved</span>
              <span className="ledger-val ledger-val-forest">
                {deliverables.approved}
              </span>
            </div>
            <div className="ledger-cell">
              <span className="ledger-label">In Review</span>
              <span className="ledger-val">{deliverables.inReview}</span>
            </div>
            <div className="ledger-cell">
              <span className="ledger-label">Changes</span>
              <span className="ledger-val ledger-val-accent">
                {deliverables.changes}
              </span>
            </div>
            <div className="ledger-cell">
              <span className="ledger-label">Draft</span>
              <span className="ledger-val ledger-val-muted">
                {deliverables.draft}
              </span>
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="bento-card projects-side-card"
          aria-label="Active projects"
        >
          <div className="bento-card-head">
            <h2 className="bento-title">Active Projects</h2>
            <Link href="/projects" className="text-link bento-subtle-link">
              View all →
            </Link>
          </div>

          {projectBars.length === 0 ? (
            <div className="bento-empty">
              No projects yet.{" "}
              {isTeam && <Link href="/projects">Create one</Link>}
            </div>
          ) : (
            <AnimatedList
              items={projectBars}
              keyExtractor={(p) => p.id}
              className="proj-ledger-list"
              renderItem={(p, _idx, isSelected) => (
                <Link
                  href={`/projects/${p.id}`}
                  className={`proj-ledger-row${isSelected ? " is-selected" : ""}`}
                >
                  <div className="proj-tile-main">
                    <div className="proj-tile-name">{p.name}</div>
                    <div className="proj-tile-sub">{p.clientName}</div>
                  </div>
                  <div className="proj-tile-right">
                    <div className="proj-tile-ms mono">
                      {p.done}/{p.total} ms
                    </div>
                    <div className="proj-tile-due mono">{p.dueDate}</div>
                  </div>
                </Link>
              )}
            />
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
