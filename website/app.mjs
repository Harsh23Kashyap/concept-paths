import { inspect, validate, nodes } from "./engine.mjs";
const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const examples = {
  chain: {
    edges: [
      ["A", "B", "causes"],
      ["B", "D", "causes"],
    ],
    iv: "A",
    dv: "D",
  },
  reverse: {
    edges: [
      ["A", "D", "associates"],
      ["D", "B", "causes"],
      ["B", "A", "causes"],
    ],
    iv: "A",
    dv: "D",
  },
  direct: { edges: [["A", "D", "causes"]], iv: "A", dv: "D" },
  empty: { edges: [], iv: "A", dv: "D" },
};
let current = structuredClone(examples.chain),
  step = 0,
  timer = null,
  graphs = null,
  undo = null;
let result = inspect(current);
const positions = { A: [110, 95], B: [310, 95], C: [110, 285], D: [510, 285] };
for (const id of ["iv", "dv"])
  for (const v of nodes) {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = v;
    $(id).append(o);
  }
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Play path";
}
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) stop();
});
function pathNow() {
  return result.reverse || result.forward || [];
}
function draw() {
  const svg = $("graph");
  svg.querySelectorAll(".drawing").forEach((e) => e.remove());
  const ns = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, text) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text) e.textContent = text;
    return e;
  };
  const g = make("g", { class: "drawing" }),
    defs = make("defs", {}),
    marker = make("marker", {
      id: "arrow",
      viewBox: "0 0 10 10",
      refX: 9,
      refY: 5,
      markerWidth: 7,
      markerHeight: 7,
      orient: "auto-start-reverse",
    });
  marker.append(make("path", { d: "M 0 0 L 10 5 L 0 10 z" }));
  defs.append(marker);
  g.append(defs);
  const trace = pathNow();
  current.edges.forEach(([a, b, k]) => {
    const [x1, y1] = positions[a],
      [x2, y2] = positions[b],
      dist = Math.hypot(x2 - x1, y2 - y1),
      dx = (x2 - x1) / dist,
      dy = (y2 - y1) / dist;
    let active = false;
    for (let i = 0; i < step && i < trace.length - 1; i++)
      if (
        (trace[i] === a && trace[i + 1] === b) ||
        (k === "associates" && trace[i] === b && trace[i + 1] === a)
      )
        active = true;
    const attrs = {
      x1: x1 + dx * 34,
      y1: y1 + dy * 34,
      x2: x2 - dx * 39,
      y2: y2 - dy * 39,
      class: `edge ${k === "associates" ? "association" : ""} ${active ? "active" : ""}`,
    };
    if (k === "causes") attrs["marker-end"] = "url(#arrow)";
    g.append(make("line", attrs));
  });
  nodes.forEach((v) => {
    const [x, y] = positions[v];
    g.append(
      make("circle", {
        cx: x,
        cy: y,
        r: 32,
        class: v === current.iv || v === current.dv ? "query-node" : "",
      }),
    );
    g.append(
      make(
        "text",
        { x, y: y + 8, "text-anchor": "middle", class: "node-label" },
        v,
      ),
    );
    if (v === current.iv || v === current.dv)
      g.append(
        make(
          "text",
          { x, y: y + 58, "text-anchor": "middle", class: "node-role" },
          v === current.iv ? "Predictor" : "Outcome",
        ),
      );
  });
  svg.append(g);
  $("graph-desc").textContent = current.edges.length
    ? current.edges
        .map(
          ([a, b, k]) =>
            `${a} ${k === "causes" ? "causes" : "is associated with"} ${b}`,
        )
        .join(". ")
    : "No stated relationships.";
  $("trace").textContent = trace.length
    ? `${result.reverse ? "Reverse causal" : "Conceptual"} path: ${trace.slice(0, Math.min(step + 1, trace.length)).join(" → ")}${step >= trace.length - 1 ? " · complete" : ""}`
    : "No path to trace";
}
function render() {
  stop();
  step = 0;
  result = inspect(current);
  $("iv").value = current.iv;
  $("dv").value = current.dv;
  $("outcome").textContent =
    result.baseline === result.accepted
      ? "The checks agree."
      : "The checks disagree.";
  $("baseline").textContent = result.baseline ? "Pass" : "Reject";
  $("baseline").className = result.baseline ? "" : "negative";
  $("extension").textContent = result.accepted ? "Pass" : "Reject";
  $("extension").className = result.accepted ? "" : "negative";
  $("baseline-reason").textContent = result.baselineReason;
  $("extension-reason").textContent = result.reverse
    ? `Outcome reaches predictor by causal path ${result.reverse.join(" → ")}. This takes priority over conceptual relatedness.`
    : result.forward
      ? `Conceptual path ${result.forward.join(" → ")}; no reverse causal path. Association on a path is not causal evidence.`
      : "No forward conceptual path exists.";
  $("certificate").textContent = JSON.stringify(
    { graph: current, ...result },
    null,
    2,
  );
  $("play").disabled = $("step").disabled = pathNow().length < 2;
  draw();
}
function choose(value) {
  current = validate(value);
  document
    .querySelectorAll("[data-example]")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        JSON.stringify(examples[b.dataset.example]) === JSON.stringify(current),
      ),
    );
  render();
}
document
  .querySelectorAll("[data-example]")
  .forEach((b) =>
    b.addEventListener("click", () => choose(examples[b.dataset.example])),
  );
for (const id of ["iv", "dv"])
  $(id).addEventListener("change", () => {
    const other = id === "iv" ? "dv" : "iv";
    current[id] = $(id).value;
    if (current.iv === current.dv)
      current[other] = nodes.find((v) => v !== current[id]);
    choose(current);
  });
$("play").onclick = () => {
  if (timer) {
    stop();
    return;
  }
  step = 0;
  draw();
  if (reducedMotion.matches) {
    $("trace").textContent = "Reduced motion: use Next step for the path.";
    return;
  }
  $("play").textContent = "Pause";
  timer = setInterval(() => {
    step++;
    draw();
    if (step >= pathNow().length - 1) stop();
  }, 700);
};
$("step").onclick = () => {
  stop();
  step = Math.min(step + 1, Math.max(0, pathNow().length - 1));
  draw();
};
$("reset").onclick = () => {
  stop();
  step = 0;
  draw();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((es) => {
  if (!es[0].isIntersecting) stop();
}).observe($("graph"));
$("theme").onclick = () => {
  const dark = document.body.classList.toggle("dark");
  $("theme").textContent = dark ? "Light view" : "Dark view";
};
$("scale").onchange = () =>
  document.documentElement.style.setProperty("--font-scale", $("scale").value);
$("edit").onclick = () => {
  stop();
  $("graph-input").value = JSON.stringify(current, null, 2);
  $("edit-error").textContent = "";
  $("editor").showModal();
};
$("apply").onclick = () => {
  try {
    choose(JSON.parse($("graph-input").value));
    $("editor").close();
  } catch (e) {
    $("edit-error").textContent = e.message;
  }
};
try {
  $("note").value = localStorage.getItem("concept-paths-note") || "";
} catch {
  $("saved").textContent = "Storage unavailable; export your rationale.";
}
$("save").onclick = () => {
  try {
    localStorage.setItem("concept-paths-note", $("note").value);
    $("saved").textContent = "Saved on this device.";
  } catch {
    $("saved").textContent = "Could not save here. Export your review instead.";
  }
};
$("clear").onclick = () => {
  undo = $("note").value;
  $("note").value = "";
  $("undo").disabled = false;
  $("saved").textContent = "Cleared in the editor. Save to update storage.";
};
$("undo").onclick = () => {
  $("note").value = undo || "";
  undo = null;
  $("undo").disabled = true;
  $("saved").textContent = "Rationale restored.";
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("certificate").textContent);
    $("copy").textContent = "Copied";
  } catch {
    $("copy").textContent = "Select the certificate text to copy";
  }
};
$("export").onclick = () => {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          schema: "concept-paths-review-v1",
          graph: current,
          review: result,
          rationale: $("note").value,
          scope:
            "Preliminary graph review only. No statistical fitting or causal identification.",
        },
        null,
        2,
      ) + "\n",
    ],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "concept-paths-review.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$("load").onclick = async () => {
  const loadButton = $("load");
  if (loadButton.getAttribute("aria-disabled") === "true") return;
  loadButton.setAttribute("aria-disabled", "true");
  $("load-status").textContent = "Loading saved graph census…";
  try {
    const response = await fetch("graphs.json");
    if (!response.ok) throw Error(`HTTP ${response.status}`);
    const value = await response.json();
    if (!Array.isArray(value) || value.length !== 1785)
      throw Error("Unexpected census size");
    for (const r of value) validate({ ...r, iv: "A", dv: "D" });
    graphs = value;
    $("graph-picker").replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a saved graph";
    placeholder.disabled = true;
    placeholder.selected = true;
    $("graph-picker").append(placeholder);
    graphs.forEach((g, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = `${i + 1} · ${g.cohort === "primary" ? "Causal DAG" : "One association"} · ${g.edges.length} edges`;
      $("graph-picker").append(o);
    });
    $("graph-picker").disabled = false;
    $("load-status").textContent =
      "1,785 saved graphs loaded. Predictor and outcome selectors expose every studied query.";
    $("load").textContent = "Reload census";
  } catch (e) {
    $("load-status").textContent =
      `Could not load the census (${e.message}). Retry; the editable examples still work.`;
    $("load").textContent = "Retry loading";
  } finally {
    loadButton.removeAttribute("aria-disabled");
  }
};
$("graph-picker").onchange = () =>
  choose({
    edges: graphs[Number($("graph-picker").value)].edges,
    iv: current.iv,
    dv: current.dv,
  });
render();
