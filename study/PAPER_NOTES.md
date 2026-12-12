# Tisane reading notes

Jun, Seo, Heer & Just, CHI 2022. DOI 10.1145/3491102.3501888.
Read the clean 25-page author-hosted manuscript, all 1222 extracted lines including references. The homepage's 16-page PDF extraction contains overlapping repeated text; it is retained privately rather than treated as clean evidence. No paper PDF or verbatim paper prose will be published.

The system elicits conceptual and measurement relationships and generates candidate GLM/GLMM structures, family/link choices and a script. It does not infer formal causal effects. Main/interaction effects require analyst decisions; random effects are included based on clustering. Three qualitative case studies demonstrate feasibility, not a randomized effectiveness estimate. A Poisson suggestion bug and a convergence failure in case study 2 are reported rather than hidden. Section 7.4 removes misleading distribution simulations/normality tests. Section 8 explicitly proposes richer explanations, logs, sensitivity analysis and model revision support.

Section 6.1 says each IV must cause or associate with the DV directly or transitively, and DV must not cause an IV. The pinned implementation's check_design_ivs/check_design_dv use direct graph.has_edge checks. Inspection revealed this before the protocol; the study is not a blinded discovery or held-out benchmark. Downstream get_query_explanation also assumes a direct edge, so changing preliminary validation alone is insufficient to support transitive queries in the full compiler.

Bounded extension: auditable path-based preflight with concrete witness paths, paired against the unmodified two preliminary checks. No GLM fitting, causal identification, random-effect generation, family selection or human usability claim. An exhaustive authored graph census measures adherence to an explicit finite contract, not real analyst error rates. Association permits a conceptual path; it is never displayed as causal proof.

Upstream Apache-2.0 license retained. Exact function source segments are vendored, imports omitted because their full compiler/GUI dependencies are outside this component study. A documented minimal graph interface implements direct typed edge lookup, matching the calls the functions make. This is component execution, not execution of the complete Tisane package.
