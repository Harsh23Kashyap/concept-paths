# Path-based preflight protocol — frozen before graph generation or scoring

## Question and prior inspection
Can a path-explaining preliminary validator implement the paper's transitive conceptual relationship contract more consistently than the released direct-edge preliminary checks? Source inspection already revealed direct-edge checks, so this is a prospective finite diagnostic, not a surprise finding.

## Primary cohort
Exhaust every directed graph on four labeled variables with no self edges, retain precisely the acyclic graphs, and test every ordered distinct (IV,DV) query. Exactly 543 labeled DAGs × 12 queries = 6516 cases expected. One IV per query. No association edges in the primary cohort. No selection by outputs, no sampling, no inferential confidence intervals on this complete finite census.

## Secondary cohort
For each primary DAG and each unordered node pair with no causal edge in either direction, add exactly one symmetric association. Test every ordered query. Keep all resulting unique typed graphs. Separate results from primary; association paths indicate conceptual relatedness only, not causal effects. No hidden, moderation, measurement or cyclic causal graphs.

## Arms and contract
Baseline executes exact vendored source definitions check_design_ivs then check_design_dv through a documented direct-edge interface; preserve exception type/message. The extension uses breadth-first conceptual reachability (forward causal edges and both directions of association), rejecting if no IV→DV conceptual path or if a causal-only DV→IV path exists. Return shortest deterministic witness paths. Both operate solely on graph/query, never oracle labels.

An independent exhaustive simple-path oracle enumerates all node permutations between query endpoints, rather than using BFS. Accept iff at least one conceptual path exists and no causal-only reverse path exists. This contract makes the paper's wording explicit; it is not a theorem that every accepted specification yields an appropriate fitted statistical model.

## Endpoints and verification
For each cohort/arm report exact accepted/rejected, false accepts/rejects relative to contract, and paired corrections/regressions. Preserve all first outputs and exceptions. Independent checker verifies exact graph/query coverage, labels and all witness edge types/path endpoints, baseline source identity, no oracle inputs, and aggregate arithmetic. Fresh rerun must reproduce canonical JSON bytes. Hash protocol, runner, oracle and vendored source before execution; hash first outputs afterward. No threshold tuning or extra run selected by outcome. Source/source-provenance failures stop execution.

## Application
A local graph review desk will display exact selected cases, labeled causal/association edges, forward/reverse witness stepping, baseline explanation/error and extension decision. Users can edit a small graph, inspect decisions and export graph/query/witness plus their own rationale. The browser performs preliminary review only, not statistical fitting or causal identification. Display limitations beside the result. Native desktop/phone/tablet, keyboard, notes/export, error/recovery checks and exact deployed artifact proof will precede completion.
