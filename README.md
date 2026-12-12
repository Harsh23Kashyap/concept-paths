# Concept Paths

An executable, bounded extension study inspired by Tisane's study-design language: show a concrete path behind preliminary graph decisions.

- [Interactive review desk](https://harsh23kashyap.github.io/concept-paths/)
- [Findings and boundaries](FINDINGS.md)
- [Frozen protocol](study/PROTOCOL.md)
- [Paper reading notes](study/PAPER_NOTES.md)
- [Tisane source](https://github.com/tea-lang-org/tisane), pinned e02303db605948dc5b966a4cc769ee2d6e2ec077

No statistical models are fitted. This is component conformance on an exhaustive authored four-variable graph census, not a reproduction of the paper's human studies or full compiler.

## Recheck

Python 3.11+ and Node 22+. No Python packages required.

```sh
python study/check_results.py
python study/runner.py /tmp/concept-paths-fresh.json
cmp results/first-records.json /tmp/concept-paths-fresh.json
node study/check_site.mjs
python -m http.server 4456 --directory website
```

The runner refuses to overwrite an existing output path. Results are never replaced during publication. FREEZE.json protects protocol/runner/oracle/source and FIRST_RESULTS.json protects the first records and summary. Exact vendored preliminary-check functions carry Tisane's Apache-2.0 license; original study/app files are MIT licensed. The paper and full source checkout are not redistributed. Fonts retain OFL notices.
