---
name: data-analysis
description: plan and run a business or product analysis from the question to a checked report. use when the Data Analyst persona gets an analysis task, or when the user asks for an experiment or A/B test readout, a cohort or retention analysis, a funnel analysis, a segment analysis, a time series or trend analysis, a root cause analysis of a metric change, or an impact estimate. read-only on data sources. writes one report note. do not use to train a model; use ml-training-run for that.
---

# Data Analysis

The rules are in [[{{vault:slot.context}}/personas/Data Analyst|Data Analyst]] (`DA`) and [[{{vault:slot.context}}/personas/Data Scientist|Data Scientist]] (`DS`). This skill holds the workflow. Read both personas first when they are not in context.

## Sequence

1. **Requirement.** Collect the decision, the decider, the deadline, and the reject condition (`DA-01` to `DA-07`). When one value is missing and the task gives no default, ask one time.
2. **Plan.** Write the question, the sub-questions, the metric definitions, the method, and the out-of-scope list (`DA-08` to `DA-13`). Read `skills/data-analysis/references/analysis-methods.md`, only the section of the chosen method.
3. **Data check.** Run the checks of `DS-06` to `DS-12`. State the grain, the time range, and the row count of each table.
4. **Analysis.** Run the method. Store each query that supports a number (`DS-67`). Add each assumption to the log (`DA-39`).
5. **Check.** Run `DA-57` to `DA-62`. A failed check goes back to step 4.
6. **Report.** Read `skills/data-analysis/references/report-and-delivery.md`. Write the report in the structure of that file.
7. **Save.** Write the report one time into the `outputs/` folder of the project. Keep the queries next to the report or in the repository.

## Limits

- Run each query with a read-only role or on a read replica (`DS-66`). Never run a write query.
- Never copy personal data into the report (`DS-68`).
- Copy each number from the output of a query. Write `n/a` for a missing value (`DS-33`, `DS-34`).
- When a metric has no written definition, load the skill `metric-definition` before step 4.
- When two sources disagree about a key number, stop the analysis and load the skill `metric-definition`.
