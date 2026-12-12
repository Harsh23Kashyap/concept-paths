# Concept Paths: finite preflight conformance study

The path extension resolves 468 rejected primary queries relative to an explicit transitive graph contract. This is not evidence of better fitted statistical models, safer causal conclusions, or improved analyst performance.

| Cohort | Graphs | Queries | Direct false rejects | Direct false accepts | Extension disagreements |
|---|---:|---:|---:|---:|---:|
| Causal DAGs | 543 | 6,516 | 468 | 0 | 0 |
| One association added | 1,242 | 14,904 | 1,668 | 468 | 0 |

The baseline accepts 2,016 primary and 6,420 secondary queries. The contract/extension accept 2,484 and 7,620 respectively. Paired corrections are 468 and 2,136; regressions are zero. Both cohorts are exhaustive finite authored censuses, not independent observations drawn from analysts. No population interval is estimated.

## Source and meaning

Jun, Seo, Heer & Just's Tisane paper (CHI 2022, DOI 10.1145/3491102.3501888), §6.1, describes direct or transitive conceptual relationships. Released commit e02303db605948dc5b966a4cc769ee2d6e2ec077 has direct-edge preliminary checks. Source inspection revealed this before protocol commit d521094. This is a source-informed diagnostic, not a blinded discovery. The runner and independent oracle were frozen before generation/scoring in a subsequent commit.

Two source-identical function bodies execute with a documented minimal direct-edge interface. This component harness omits the full package import chain, GUI and fitting dependencies. It is not a complete Tisane reproduction. Apache-2.0 license and upstream authorship are retained in vendor/.

The extension finds a conceptual IV-to-DV path (forward cause or symmetric association) and rejects any causal-only DV-to-IV path. It supplies deterministic shortest witness paths. The independent oracle enumerates all possible simple paths using permutations. The zero disagreement result validates this finite implementation against that contract; it does not validate the contract as sufficient statistical reasoning.

## Practical application

Concept Paths lets a reviewer edit a four-variable design, trace a reason, compare direct and path decisions, browse every saved graph/query, and export an explanation with a rationale. It does not fit a model or infer an adjustment set. An association is explicitly not displayed as causal proof.

A standalone preflight change is insufficient to fix the complete compiler: downstream get_query_explanation assumes a direct edge too. Future work needs compiler-wide handling of transitive explanations, multiple predictors and measurement relationships, then human evaluation of comprehension and errors without significance-driven model selection.

## Verification

Independent checks establish exact 543-DAG primary and 1,242-graph secondary coverage, all ordered query pairs, direct-edge baseline behavior, simple-path oracle labels, witness edge validity and aggregate arithmetic. A fresh deterministic run matches first-records.json byte for byte. Browser engine and public graph projection checks match all 21,420 records, including witness ordering; flipping oracle/baseline labels does not alter engine output. First outputs are sealed separately from later QA.
