# Unmodified function definitions from tea-lang-org/tisane, Apache-2.0.
# Commit e02303db605948dc5b966a4cc769ee2d6e2ec077, tisane/main.py.
# The harness supplies a minimal Design interface; it does not run the full compiler.
from __future__ import annotations

def check_design_ivs(design: Design):
    dv = design.dv
    for i in design.ivs:
        has_cause = design.graph.has_edge(start=i, end=dv, edge_type="causes")
        has_associate = design.graph.has_edge(start=i, end=dv, edge_type="associates")

        # Variable i has neither a cause nor an associate relationship with the DV
        if not has_cause and not has_associate:
            raise ValueError(
                f"The independent variable {i.name} does not have a conceptual relationship with the dependent variable {dv.name}. Every independent variable should either CAUSE or  ASSOCIATE_WITH the dependent variable."
            )

    return True

def check_design_dv(design: Design):
    dv = design.dv

    for i in design.ivs:
        dv_causes = design.graph.has_edge(start=dv, end=i, edge_type="causes")

        if dv_causes:
            raise ValueError(
                f"The dependent variable {dv.name} causes the independent variable {i.name}."
            )

    return True
