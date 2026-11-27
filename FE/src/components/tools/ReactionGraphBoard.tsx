"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  FlaskConical,
  GitBranch,
  Route,
  Sparkles,
} from "lucide-react";
import {
  REACTION_GRAPH_CLUSTERS,
  findReactionPaths,
  type ReactionGraphEdge,
  type ReactionGraphNode,
} from "@/data/reaction-graph-data";
import { ChemText } from "@/components/quiz/ChemText";

const NODE_KIND_STYLE: Record<
  ReactionGraphNode["kind"],
  { fill: string; stroke: string; text: string }
> = {
  START: { fill: "#FAF3E3", stroke: "#C89F65", text: "#7C5318" },
  METAL: { fill: "#F2ECF8", stroke: "#B59AD2", text: "#583B78" },
  OXIDE: { fill: "#FDECE7", stroke: "#E2A390", text: "#9A3A22" },
  BASE: { fill: "#E6F4F1", stroke: "#8AC4B8", text: "#1E6055" },
  SALT: { fill: "#FFFDFB", stroke: "#D6B7C1", text: "#3B232B" },
  ACID: { fill: "#FCE6EB", stroke: "#E097AA", text: "#9B2C47" },
  ORGANIC: { fill: "#FDF4F6", stroke: "#DFB0BE", text: "#593D46" },
  GAS: { fill: "#E8F2FA", stroke: "#9BC2E3", text: "#1E5380" },
};

/**
 * Strip LaTeX underscores/braces for crisp SVG plain formula labels (with Unicode subscripts)
 */
function toSvgFormula(raw: string): string {
  const subMap: Record<string, string> = {
    "0": "₀",
    "1": "₁",
    "2": "₂",
    "3": "₃",
    "4": "₄",
    "5": "₅",
    "6": "₆",
    "7": "₇",
    "8": "₈",
    "9": "₉",
    n: "ₙ",
  };
  return raw
    .replace(/_\{([^}]+)\}/g, (_, g: string) =>
      g
        .split("")
        .map((c) => subMap[c] ?? c)
        .join(""),
    )
    .replace(/_([0-9n])/g, (_, c: string) => subMap[c] ?? c)
    .replace(/\\uparrow/g, "↑")
    .replace(/\\downarrow/g, "↓");
}

function getEdgeGeometry(
  fromNode: ReactionGraphNode,
  toNode: ReactionGraphNode,
  curveOffset = 0,
) {
  const dx = toNode.x - fromNode.x;
  const dy = toNode.y - fromNode.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const nx = -uy;
  const ny = ux;

  // Approximate pill bounding trim
  const startPad = Math.min(54, dist * 0.28);
  const endPad = Math.min(58, dist * 0.3);
  const sx = fromNode.x + ux * startPad;
  const sy = fromNode.y + uy * startPad;
  const ex = toNode.x - ux * endPad;
  const ey = toNode.y - uy * endPad;

  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  const cx = mx + nx * curveOffset;
  const cy = my + ny * curveOffset;

  // Point on quadratic Bézier at t = 0.5
  const lx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
  const ly = 0.25 * sy + 0.5 * cy + 0.25 * ey;

  return {
    d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    lx,
    ly,
  };
}

export function ReactionGraphBoard() {
  const [clusterId, setClusterId] = useState(REACTION_GRAPH_CLUSTERS[0].id);
  const cluster = useMemo(
    () =>
      REACTION_GRAPH_CLUSTERS.find((c) => c.id === clusterId) ??
      REACTION_GRAPH_CLUSTERS[0],
    [clusterId],
  );

  // Interaction mode: "path" (Find A -> B) or "explore" (Inspect 1 node's incoming/outgoing)
  const [mode, setMode] = useState<"path" | "explore">("path");
  const [startId, setStartId] = useState(cluster.defaultStartId);
  const [endId, setEndId] = useState(cluster.defaultEndId);
  const [selectedPathIdx, setSelectedPathIdx] = useState(0);
  const [activeEdgeId, setActiveEdgeId] = useState<string | null>(null);
  const [exploreNodeId, setExploreNodeId] = useState<string>(
    cluster.defaultStartId,
  );

  // Self-test Quiz Mode (hides reagent & equation until revealed)
  const [quizMode, setQuizMode] = useState(false);
  const [revealedEdgeIds, setRevealedEdgeIds] = useState<
    Record<string, boolean>
  >({});

  const nodeMap = useMemo(
    () => new Map(cluster.nodes.map((n) => [n.id, n])),
    [cluster],
  );

  const foundPaths = useMemo(
    () => findReactionPaths(cluster, startId, endId, 3, 6),
    [cluster, startId, endId],
  );

  const currentPath =
    foundPaths[selectedPathIdx] ?? foundPaths[0] ?? null;

  const pathEdgeIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    if (mode === "path" && currentPath) {
      currentPath.edges.forEach((e, idx) => map.set(e.id, idx + 1));
    }
    return map;
  }, [mode, currentPath]);

  const pathNodeSet = useMemo(() => {
    const set = new Set<string>();
    if (mode === "path" && currentPath) {
      currentPath.nodeIds.forEach((id) => set.add(id));
    }
    return set;
  }, [mode, currentPath]);

  // Active edge displayed in the Reaction Inspector
  const inspectedEdge: ReactionGraphEdge | null = useMemo(() => {
    if (activeEdgeId) {
      const found = cluster.edges.find((e) => e.id === activeEdgeId);
      if (found) return found;
    }
    if (mode === "path" && currentPath && currentPath.edges.length > 0) {
      return currentPath.edges[0];
    }
    if (mode === "explore") {
      return (
        cluster.edges.find(
          (e) => e.from === exploreNodeId || e.to === exploreNodeId,
        ) ??
        cluster.edges[0] ??
        null
      );
    }
    return cluster.edges[0] ?? null;
  }, [activeEdgeId, cluster.edges, mode, currentPath, exploreNodeId]);

  const exploredNode = nodeMap.get(exploreNodeId) ?? cluster.nodes[0];
  const incomingEdges = useMemo(
    () => cluster.edges.filter((e) => e.to === exploreNodeId),
    [cluster.edges, exploreNodeId],
  );
  const outgoingEdges = useMemo(
    () => cluster.edges.filter((e) => e.from === exploreNodeId),
    [cluster.edges, exploreNodeId],
  );

  function handleSelectCluster(nextClusterId: string) {
    const next =
      REACTION_GRAPH_CLUSTERS.find((c) => c.id === nextClusterId) ??
      REACTION_GRAPH_CLUSTERS[0];
    setClusterId(next.id);
    setMode("path");
    setStartId(next.defaultStartId);
    setEndId(next.defaultEndId);
    setExploreNodeId(next.defaultStartId);
    setSelectedPathIdx(0);
    setActiveEdgeId(null);
    setRevealedEdgeIds({});
  }

  function handlePickPair(from: string, to: string) {
    setMode("path");
    setStartId(from);
    setEndId(to);
    setSelectedPathIdx(0);
    setActiveEdgeId(null);
  }

  function handleSwapPair() {
    setMode("path");
    setStartId(endId);
    setEndId(startId);
    setSelectedPathIdx(0);
    setActiveEdgeId(null);
  }

  function handleNodeClick(nodeId: string) {
    setMode("explore");
    setExploreNodeId(nodeId);
    const firstConnected = cluster.edges.find(
      (e) => e.from === nodeId || e.to === nodeId,
    );
    setActiveEdgeId(firstConnected?.id ?? null);
  }

  const isEdgeRevealed = inspectedEdge
    ? !quizMode || Boolean(revealedEdgeIds[inspectedEdge.id])
    : true;

  return (
    <section className="w-full min-w-0 space-y-5">
      {/* 1. CLUSTER SELECTOR (4 CORE CURRICULUM GRAPHS) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {REACTION_GRAPH_CLUSTERS.map((c) => {
          const active = c.id === cluster.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectCluster(c.id)}
              className={`cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? "border-[#BE4B66] bg-[#FCEEF2]/85 text-[#3B232B] shadow-[0_10px_22px_-12px_rgba(190,75,102,0.5)]"
                  : "border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FDF6F8]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#A63A54]">
                  {c.gradeLabel}
                </span>
                <span className="rounded-full bg-white/90 px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#7C5725]">
                  {c.edges.length} PƯ
                </span>
              </div>
              <p className="mt-1 line-clamp-2 font-serif text-[15.5px] leading-snug font-bold text-[#3B232B]">
                {c.title}
              </p>
            </button>
          );
        })}
      </div>

      {/* 2. INTERACTIVE PATHFINDER + MINDMAP CARD */}
      <div className="editorial-card w-full min-w-0 overflow-hidden rounded-[24px] bg-[#FFFDFB] p-4 sm:p-6">
        {/* Header & Mode Controls */}
        <div className="flex flex-col justify-between gap-3 border-b border-[rgba(190,75,102,0.14)] pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-serif text-[21px] leading-snug font-bold text-[#3B232B] sm:text-[24px]">
              {cluster.title}
            </h2>
            <p className="mt-0.5 text-[13.5px] font-medium text-[#593D46]">
              {cluster.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch between Pathfinder & Explore Node */}
            <div className="inline-flex rounded-full border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] p-0.5">
              <button
                type="button"
                onClick={() => setMode("path")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors ${
                  mode === "path"
                    ? "bg-[#BE4B66] text-[#FFFDFB]"
                    : "text-[#593D46] hover:text-[#A63A54]"
                }`}
              >
                <Route className="h-3.5 w-3.5" />
                <span>Tìm đường A → B</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("explore")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors ${
                  mode === "explore"
                    ? "bg-[#3B232B] text-[#FFFDFB]"
                    : "text-[#593D46] hover:text-[#3B232B]"
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Khám phá 1 chất</span>
              </button>
            </div>

            {/* Quiz Mode Toggle */}
            <button
              type="button"
              aria-pressed={quizMode}
              onClick={() => {
                setQuizMode((v) => !v);
                setRevealedEdgeIds({});
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-colors ${
                quizMode
                  ? "border-[#BE4B66] bg-[#3B232B] text-[#FAF3E3]"
                  : "border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] text-[#7C5725] hover:bg-[#F3E5C8]"
              }`}
            >
              {quizMode ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>{quizMode ? "Đang ẩn đáp án (Tự ôn)" : "Chế độ Tự ôn"}</span>
            </button>
          </div>
        </div>

        {/* Pathfinder Bar (A -> B Picker + Quick Chips) */}
        <div className="mt-4 rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] p-3.5 sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] font-bold text-[#8C5A68]">
                Đi từ:
              </span>
              <select
                aria-label="Chọn chất xuất phát"
                value={startId}
                onChange={(e) => {
                  setMode("path");
                  setStartId(e.target.value);
                  setSelectedPathIdx(0);
                  setActiveEdgeId(null);
                }}
                className="rounded-xl border border-[rgba(190,75,102,0.25)] bg-white px-3 py-1.5 text-[13.5px] font-bold text-[#3B232B]"
              >
                {cluster.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {toSvgFormula(n.formula)} ({n.name})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleSwapPair}
                title="Đảo chiều chất đầu và chất đích"
                className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] bg-white p-2 text-[#A63A54] hover:bg-[#FCEEF2]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>

              <span className="text-[12.5px] font-bold text-[#8C5A68]">
                Đến:
              </span>
              <select
                aria-label="Chọn chất đích"
                value={endId}
                onChange={(e) => {
                  setMode("path");
                  setEndId(e.target.value);
                  setSelectedPathIdx(0);
                  setActiveEdgeId(null);
                }}
                className="rounded-xl border border-[rgba(190,75,102,0.25)] bg-white px-3 py-1.5 text-[13.5px] font-bold text-[#3B232B]"
              >
                {cluster.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {toSvgFormula(n.formula)} ({n.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Challenge Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11.5px] font-bold text-[#8C5A68]">
                Thử nhanh:
              </span>
              {cluster.quickPairs.map((qp) => {
                const isPicked =
                  mode === "path" && startId === qp.from && endId === qp.to;
                return (
                  <button
                    key={qp.label}
                    type="button"
                    onClick={() => handlePickPair(qp.from, qp.to)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-bold transition-colors ${
                      isPicked
                        ? "bg-[#BE4B66] text-[#FFFDFB]"
                        : "border border-[rgba(190,75,102,0.2)] bg-white text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                    }`}
                  >
                    {qp.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alternative Found Paths Selector */}
          {mode === "path" ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(190,75,102,0.12)] pt-3">
              {foundPaths.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-emerald-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      Tìm thấy {foundPaths.length} lộ trình chuyển hóa:
                    </span>
                  </span>
                  {foundPaths.map((fp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedPathIdx(idx);
                        setActiveEdgeId(fp.edges[0]?.id ?? null);
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-bold transition-colors ${
                        selectedPathIdx === idx
                          ? "bg-[#3B232B] text-[#FFFDFB]"
                          : "border border-[rgba(190,75,102,0.2)] bg-white text-[#593D46] hover:bg-[#FCEEF2]"
                      }`}
                    >
                      {idx === 0
                        ? `Cách 1 · Ngắn nhất (${fp.edges.length} bước)`
                        : `Cách ${idx + 1} (${fp.edges.length} bước)`}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] font-semibold text-[#A63A54]">
                  {startId === endId
                    ? "Hãy chọn 2 chất khác nhau để tìm đường chuyển hóa nhé!"
                    : "Chưa có đường chuyển hóa trực tiếp giữa 2 chất này trong cùng cụm bản đồ — thử đảo chiều (⇄) hoặc chọn cặp chất khác!"}
                </p>
              )}

              <span className="text-[11.5px] font-semibold text-[#8C5A68]">
                Mẹo: Chạm vào bất kỳ <strong>chất</strong> hoặc{" "}
                <strong>mũi tên</strong> nào trên sơ đồ bên dưới để xem chi tiết.
              </span>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[rgba(190,75,102,0.12)] pt-3 text-[12.5px] font-semibold text-[#593D46]">
              <span>
                Đang khám phá chất:{" "}
                <strong className="text-[#3B232B]">
                  {toSvgFormula(exploredNode.formula)} ({exploredNode.name})
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#7C5725]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C89F65]" />
                <span>
                  Mũi tên VÀNG = Điều chế ra {toSvgFormula(exploredNode.formula)}{" "}
                  ({incomingEdges.length})
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#A63A54]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#BE4B66]" />
                <span>
                  Mũi tên HỒNG = Phản ứng từ {toSvgFormula(exploredNode.formula)}{" "}
                  ({outgoingEdges.length})
                </span>
              </span>
            </div>
          )}
        </div>

        {/* ============================================================
            INTERACTIVE SVG DIRECTED REACTION GRAPH (MINDMAP)
            ============================================================ */}
        <p className="mt-3 text-[12px] font-semibold text-[#8C5A68] lg:hidden">
          Vuốt ngang sơ đồ để quan sát toàn bộ các nhánh phản ứng và chạm vào
          từng mũi tên.
        </p>

        <div className="mt-2 w-full max-w-full overflow-x-auto rounded-2xl border border-[rgba(190,75,102,0.14)] bg-gradient-to-br from-[#FCF9F7] via-[#FFFDFB] to-[#FAF3E3]/35 p-2">
          <svg
            viewBox="0 0 960 445"
            className="h-auto w-full min-w-[780px] select-none"
            role="img"
            aria-label={`Sơ đồ chuyển hóa tương tác: ${cluster.title}`}
          >
            <defs>
              <marker
                id="arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#C9B0B8" />
              </marker>
              <marker
                id="arrow-rose"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#BE4B66" />
              </marker>
              <marker
                id="arrow-gold"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#B5853E" />
              </marker>
            </defs>

            {/* Subtle background grid dots */}
            <pattern
              id="chem-dots"
              x="0"
              y="0"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="rgba(190,75,102,0.08)" />
            </pattern>
            <rect width="960" height="445" fill="url(#chem-dots)" rx="14" />

            {/* EDGES (ARROWS) */}
            {cluster.edges.map((edge) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;

              const geom = getEdgeGeometry(
                fromNode,
                toNode,
                edge.curveOffset ?? 0,
              );
              const pathStepNum = pathEdgeIndexMap.get(edge.id);
              const isInspected = inspectedEdge?.id === edge.id;
              const isExploreIn =
                mode === "explore" && edge.to === exploreNodeId;
              const isExploreOut =
                mode === "explore" && edge.from === exploreNodeId;

              let stroke = "#D5BFC6";
              let strokeWidth = 1.65;
              let markerEnd = "url(#arrow-muted)";
              let opacity = 0.45;

              if (mode === "path") {
                if (pathStepNum) {
                  stroke = "#BE4B66";
                  strokeWidth = isInspected ? 3.5 : 2.6;
                  markerEnd = "url(#arrow-rose)";
                  opacity = 1;
                } else if (isInspected) {
                  stroke = "#B5853E";
                  strokeWidth = 2.6;
                  markerEnd = "url(#arrow-gold)";
                  opacity = 0.95;
                } else if (foundPaths.length === 0) {
                  opacity = 0.72;
                }
              } else {
                if (isExploreOut) {
                  stroke = "#BE4B66";
                  strokeWidth = isInspected ? 3.4 : 2.4;
                  markerEnd = "url(#arrow-rose)";
                  opacity = 1;
                } else if (isExploreIn) {
                  stroke = "#B5853E";
                  strokeWidth = isInspected ? 3.4 : 2.4;
                  markerEnd = "url(#arrow-gold)";
                  opacity = 1;
                } else {
                  opacity = 0.22;
                }
              }

              const showBadge =
                Boolean(pathStepNum) ||
                isInspected ||
                isExploreIn ||
                isExploreOut;

              return (
                <g
                  key={edge.id}
                  onClick={() => setActiveEdgeId(edge.id)}
                  className="cursor-pointer"
                  style={{ opacity }}
                >
                  {/* Wide transparent hit area for effortless clicking */}
                  <path
                    d={geom.d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="16"
                  />
                  <path
                    d={geom.d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    markerEnd={markerEnd}
                  />

                  {/* Interactive step / reaction marker badge on the curve midpoint */}
                  {showBadge ? (
                    <g transform={`translate(${geom.lx}, ${geom.ly})`}>
                      <circle
                        r={pathStepNum ? 11.5 : 9}
                        fill={
                          isInspected
                            ? "#3B232B"
                            : isExploreIn
                              ? "#B5853E"
                              : "#BE4B66"
                        }
                        stroke="#FFFDFB"
                        strokeWidth="2"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFDFB"
                        fontSize={pathStepNum ? "10.5" : "9"}
                        fontWeight="700"
                      >
                        {quizMode && !revealedEdgeIds[edge.id]
                          ? "?"
                          : pathStepNum
                            ? String(pathStepNum)
                            : "•"}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {/* NODES (CHEMICAL SUBSTANCES) */}
            {cluster.nodes.map((node) => {
              const style = NODE_KIND_STYLE[node.kind];
              const isStart = mode === "path" && node.id === startId;
              const isEnd = mode === "path" && node.id === endId;
              const isOnPath = mode === "path" && pathNodeSet.has(node.id);
              const isExplored =
                mode === "explore" && node.id === exploreNodeId;
              const isConnectedExplore =
                mode === "explore" &&
                (incomingEdges.some((e) => e.from === node.id) ||
                  outgoingEdges.some((e) => e.to === node.id));

              const dimmed =
                (mode === "path" && foundPaths.length > 0 && !isOnPath) ||
                (mode === "explore" && !isExplored && !isConnectedExplore);

              const displayFormula = toSvgFormula(node.formula);
              const pillW = Math.max(92, Math.min(136, displayFormula.length * 8.4 + 26));
              const pillH = 44;

              const activeFill =
                isStart || isEnd || isExplored
                  ? "#BE4B66"
                  : isOnPath
                    ? "#FFFDFB"
                    : style.fill;
              const activeStroke =
                isStart || isEnd || isExplored
                  ? "#3B232B"
                  : isOnPath
                    ? "#BE4B66"
                    : style.stroke;
              const activeText =
                isStart || isEnd || isExplored ? "#FFFDFB" : style.text;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => handleNodeClick(node.id)}
                  className="cursor-pointer transition-opacity duration-150"
                  style={{ opacity: dimmed ? 0.38 : 1 }}
                >
                  <rect
                    x={-pillW / 2}
                    y={-pillH / 2}
                    width={pillW}
                    height={pillH}
                    rx="13"
                    fill={activeFill}
                    stroke={activeStroke}
                    strokeWidth={
                      isStart || isEnd || isExplored || isOnPath ? 2.2 : 1.3
                    }
                  />
                  <text
                    y="-4"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={activeText}
                    fontSize={displayFormula.length > 11 ? "11.5" : "13.5"}
                    fontWeight="700"
                    fontFamily="serif"
                  >
                    {displayFormula}
                  </text>
                  <text
                    y="12"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={activeText}
                    fontSize="8.8"
                    fontWeight="600"
                    opacity={isStart || isEnd || isExplored ? 0.92 : 0.78}
                  >
                    {node.name.length > 16
                      ? `${node.name.slice(0, 15)}…`
                      : node.name}
                  </text>

                  {/* Start / Goal micro badge */}
                  {isStart || isEnd ? (
                    <g transform={`translate(0, ${-pillH / 2 - 9})`}>
                      <rect
                        x="-22"
                        y="-7"
                        width="44"
                        height="14"
                        rx="7"
                        fill="#3B232B"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FAF3E3"
                        fontSize="8"
                        fontWeight="700"
                      >
                        {isStart ? "ĐẦU" : "ĐÍCH"}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* ============================================================
          3. STEP-BY-STEP TRAIL & DETAILED REACTION INSPECTOR
          ============================================================ */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* LEFT (5 cols): Step-by-Step Path List OR Node Neighbors */}
        <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-5">
          {mode === "path" && currentPath ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-serif text-[18px] font-bold text-[#3B232B]">
                  <GitBranch className="h-4.5 w-4.5 text-[#BE4B66]" />
                  <span>Các bước trên lộ trình ({currentPath.edges.length})</span>
                </h3>
              </div>

              <div className="mt-3 space-y-2">
                {currentPath.edges.map((edge, idx) => {
                  const fromN = nodeMap.get(edge.from);
                  const toN = nodeMap.get(edge.to);
                  const active = inspectedEdge?.id === edge.id;
                  const hideHint = quizMode && !revealedEdgeIds[edge.id];

                  return (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => setActiveEdgeId(edge.id)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? "border-[#BE4B66] bg-[#FCEEF2]/85 text-[#3B232B]"
                          : "border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FDF4F6]"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#3B232B]">
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#BE4B66] text-[11px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <span className="truncate">
                            {fromN ? toSvgFormula(fromN.formula) : edge.from} →{" "}
                            {toN ? toSvgFormula(toN.formula) : edge.to}
                          </span>
                        </p>
                        <p className="mt-0.5 pl-6.5 text-[12px] font-semibold text-[#7C5725]">
                          {hideHint ? (
                            "Bấm xem & tự đoán tác nhân..."
                          ) : (
                            <ChemText text={edge.reagent} />
                          )}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#BE4B66]" />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <span className="rounded-full bg-[#FAF3E3] px-2.5 py-0.5 text-[11.5px] font-bold text-[#7C5725]">
                  Hồ sơ chất đang chọn
                </span>
                <h3 className="mt-1.5 font-serif text-[20px] font-bold text-[#3B232B]">
                  <ChemText text={exploredNode.formula} /> — {exploredNode.name}
                </h3>
                {exploredNode.note ? (
                  <p className="mt-1 text-[13.5px] font-medium text-[#593D46]">
                    {exploredNode.note}
                  </p>
                ) : null}
              </div>

              {incomingEdges.length > 0 ? (
                <div>
                  <p className="text-[12px] font-bold text-[#7C5725] uppercase">
                    Điều chế ra {toSvgFormula(exploredNode.formula)} (
                    {incomingEdges.length})
                  </p>
                  <div className="mt-1.5 space-y-1.5">
                    {incomingEdges.map((edge) => {
                      const fromN = nodeMap.get(edge.from);
                      return (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => setActiveEdgeId(edge.id)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-[13px] font-bold ${
                            inspectedEdge?.id === edge.id
                              ? "border-[#C89F65] bg-[#FAF3E3] text-[#3B232B]"
                              : "border-[rgba(200,159,101,0.3)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FAF3E3]/60"
                          }`}
                        >
                          <span>
                            {fromN ? toSvgFormula(fromN.formula) : edge.from} →{" "}
                            {toSvgFormula(exploredNode.formula)}
                          </span>
                          <span className="text-[11.5px] text-[#7C5725]">
                            {quizMode && !revealedEdgeIds[edge.id] ? (
                              "?"
                            ) : (
                              <ChemText text={edge.reagent} />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {outgoingEdges.length > 0 ? (
                <div>
                  <p className="text-[12px] font-bold text-[#A63A54] uppercase">
                    Phản ứng từ {toSvgFormula(exploredNode.formula)} (
                    {outgoingEdges.length})
                  </p>
                  <div className="mt-1.5 space-y-1.5">
                    {outgoingEdges.map((edge) => {
                      const toN = nodeMap.get(edge.to);
                      return (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => setActiveEdgeId(edge.id)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-[13px] font-bold ${
                            inspectedEdge?.id === edge.id
                              ? "border-[#BE4B66] bg-[#FCEEF2] text-[#3B232B]"
                              : "border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2]/60"
                          }`}
                        >
                          <span>
                            {toSvgFormula(exploredNode.formula)} →{" "}
                            {toN ? toSvgFormula(toN.formula) : edge.to}
                          </span>
                          <span className="text-[11.5px] text-[#A63A54]">
                            {quizMode && !revealedEdgeIds[edge.id] ? (
                              "?"
                            ) : (
                              <ChemText text={edge.reagent} />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* RIGHT (7 cols): Deep Reaction Inspector Card */}
        <div className="editorial-card rounded-2xl bg-gradient-to-br from-[#FDF2F5]/75 via-[#FFFDFB] to-[#FAF3E3]/55 p-5 sm:p-6 lg:col-span-7">
          {inspectedEdge ? (
            (() => {
              const fromN = nodeMap.get(inspectedEdge.from);
              const toN = nodeMap.get(inspectedEdge.to);
              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BE4B66] px-3 py-1 text-[12px] font-bold text-[#FFFDFB]">
                      <FlaskConical className="h-3.5 w-3.5" />
                      <span>
                        {fromN ? toSvgFormula(fromN.formula) : inspectedEdge.from}{" "}
                        → {toN ? toSvgFormula(toN.formula) : inspectedEdge.to}
                      </span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                        inspectedEdge.difficulty === "Hay bẫy thi"
                          ? "bg-rose-100 text-[#A63A54]"
                          : inspectedEdge.difficulty === "Vận dụng"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {inspectedEdge.difficulty}
                    </span>
                  </div>

                  {!isEdgeRevealed ? (
                    <div className="rounded-2xl border border-dashed border-[rgba(190,75,102,0.35)] bg-[#FFFDFB] p-6 text-center">
                      <p className="font-serif text-[19px] font-bold text-[#3B232B]">
                        Đố em: Dùng tác nhân &amp; điều kiện gì để biến{" "}
                        <span className="text-[#BE4B66]">
                          {fromN
                            ? toSvgFormula(fromN.formula)
                            : inspectedEdge.from}
                        </span>{" "}
                        thành{" "}
                        <span className="text-[#BE4B66]">
                          {toN ? toSvgFormula(toN.formula) : inspectedEdge.to}
                        </span>
                        ?
                      </p>
                      <p className="mt-1.5 text-[13.5px] font-medium text-[#593D46]">
                        Thử tự viết nháp phương trình cân bằng rồi bấm mở đáp án
                        nhé!
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedEdgeIds((prev) => ({
                            ...prev,
                            [inspectedEdge.id]: true,
                          }))
                        }
                        className="btn-shimmer mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Hiện đáp án phương trình &amp; bẫy thi</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-[12.5px] font-bold text-[#7C5725]">
                          Tác nhân &amp; Điều kiện:{" "}
                          <span className="text-[#3B232B]">
                            <ChemText text={inspectedEdge.reagent} /> ·{" "}
                            {inspectedEdge.condition}
                          </span>
                        </p>
                        <div className="mt-2.5 overflow-x-auto rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] px-4 py-3.5 font-sans text-[16px] font-bold text-[#3B232B] sm:text-[17.5px]">
                          <ChemText text={inspectedEdge.equation} />
                        </div>
                      </div>

                      <div className="rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB]/85 px-4 py-3 text-[14px] leading-relaxed font-medium text-[#593D46]">
                        <strong className="text-[#3B232B]">
                          Hiện tượng quan sát:
                        </strong>{" "}
                        {inspectedEdge.phenomenon}
                      </div>

                      <div className="rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3]/75 px-4 py-3 text-[14px] leading-relaxed font-medium text-[#3B232B]">
                        <strong className="text-[#A63A54]">
                          Lưu ý bẫy thi của Cô Thảo:
                        </strong>{" "}
                        {inspectedEdge.trapNote}
                      </div>
                    </>
                  )}
                </div>
              );
            })()
          ) : (
            <p className="py-10 text-center text-[14.5px] font-semibold text-[#593D46]">
              Chạm vào bất kỳ mũi tên nào trên bản đồ để xem phương trình chi
              tiết.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
