export const nodes = ["A", "B", "C", "D"];
export function validate(value) {
  if (
    !value ||
    !Array.isArray(value.edges) ||
    value.edges.length > 12 ||
    !nodes.includes(value.iv) ||
    !nodes.includes(value.dv) ||
    value.iv === value.dv
  )
    throw Error(
      "Use four variables A–D, distinct predictor/outcome, and at most 12 edges.",
    );
  const seen = new Set();
  for (const edge of value.edges) {
    if (
      !Array.isArray(edge) ||
      edge.length !== 3 ||
      !nodes.includes(edge[0]) ||
      !nodes.includes(edge[1]) ||
      edge[0] === edge[1] ||
      !["causes", "associates"].includes(edge[2])
    )
      throw Error(
        "Each edge needs two distinct A–D variables and causes or associates.",
      );
    const key =
      edge[2] === "associates"
        ? [edge[0], edge[1]].sort().join("") + edge[2]
        : edge.join("");
    if (seen.has(key)) throw Error("Remove repeated edges.");
    seen.add(key);
  }
  for (const v of nodes)
    if (walk(value.edges, v, v, true))
      throw Error(
        "Causal cycles are outside this study. Remove a causal edge.",
      );
  return { edges: value.edges.map((e) => [...e]), iv: value.iv, dv: value.dv };
}
export function walk(edges, start, end, causal = false) {
  const queue = [[start]],
    visited = new Set([start]);
  while (queue.length) {
    const p = queue.shift(),
      next = new Set();
    for (const [a, b, k] of edges) {
      if ((k === "causes" || !causal) && a === p.at(-1)) next.add(b);
      if (!causal && k === "associates" && b === p.at(-1)) next.add(a);
    }
    for (const v of [...next].sort()) {
      if (v === end) return [...p, v];
      if (!visited.has(v)) {
        visited.add(v);
        queue.push([...p, v]);
      }
    }
  }
  return null;
}
export function inspect(value) {
  const { edges, iv, dv } = validate(value);
  const direct = (a, b, k) =>
    edges.some(
      ([x, y, z]) =>
        z === k &&
        ((x === a && y === b) || (k === "associates" && y === a && x === b)),
    );
  const related = direct(iv, dv, "causes") || direct(iv, dv, "associates");
  const baseline = related && !direct(dv, iv, "causes");
  const forward = walk(edges, iv, dv),
    reverse = walk(edges, dv, iv, true);
  return {
    baseline,
    baselineReason: !related
      ? "No direct predictor-to-outcome causal or association edge."
      : direct(dv, iv, "causes")
        ? "Outcome directly causes the predictor."
        : "Both direct-edge checks pass.",
    accepted: Boolean(forward && !reverse),
    forward,
    reverse,
  };
}
