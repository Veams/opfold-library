---
name: metric-definition
description: define one metric in a written, checkable form, or find the cause when two sources show different values for one metric. use when the Data Analyst persona needs a metric that has no written definition, when the user asks to define, document, or standardize a metric or a KPI, or when a dashboard and a report, or two systems, disagree about a number. read-only on data sources.
---

# Metric Definition

The rules are in [[{{vault:slot.context}}/personas/Data Analyst|Data Analyst]] (`DA-14` to `DA-25`). This skill holds the two workflows. Read `skills/metric-definition/references/definition-and-reconciliation.md` before the first step of each workflow.

## Workflow A: define a metric

1. Search the project wiki and the repository for an existing definition. Use it when it exists, and record a difference (`DA-20`).
2. Answer the seven questions of the reference file.
3. Fill the definition template of the reference file.
4. Test the definition with one query on real data. Check the edge cases of the template.
5. Give the definition to the owner of the metric for a confirmation. Record the name and the date.
6. Store the definition with the analysis. Propose it for the project wiki. Do not write into an LLM wiki without a request.

## Workflow B: reconcile two sources

1. Set the tolerance before the comparison (`DA-24`).
2. Read both values from the source systems for the same fixed period.
3. Compare in the order of the reference file. Stop at the first difference that explains the gap, and measure how much of the gap it explains.
4. Sample 20 rows on each side that the other side does not have (`DA-23`).
5. Write the close-out of the reference file: cause, source of truth, correction, and the reports that need a new calculation.

## Limits

- Never run a write query. The correction of a source is a task for its owner.
- The analyst does not select the source of truth alone. The owner of the metric decides.
- Never copy personal data from the sampled rows into the close-out.
