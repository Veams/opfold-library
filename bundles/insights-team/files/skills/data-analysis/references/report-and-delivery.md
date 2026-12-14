# Report and Delivery

Read this file before you write the report of an analysis.

## Report structure

```markdown
# <Finding in one sentence>

**Question:** <the question and the decision that it supports>
**Answer:** <one sentence>
**Confidence:** <low | medium | high>, <the fact that can change the answer>

## Key points
1. <point with a number, a comparison, and a direction>
2. ...
3. ...

## Recommendation
<action>, owner: <name>, date: <date>

## Evidence
<one section per key point: table or chart, sample size, interval>

## Impact
| Case | Value | Main input |
| --- | --- | --- |
| low | | |
| base | | |
| high | | |

## Assumptions
| # | Assumption | Category | Confidence | Impact | Validation |
| --- | --- | --- | --- | --- | --- |

## Not in scope
## Rejected hypotheses and removed findings
## Method and queries
```

Rules for the structure:

- The title and the first sentence of each section, read alone, give the answer, the recommendation, and the main risk.
- A maximum of three key points. The points are parallel and do not overlap.
- A summary for a decider has 3 to 5 numbers and a maximum of one chart.
- Use the direct structure (answer first) for a reader with little time. When the answer is against the expectation, use the order situation, problem, answer.

## Numbers in text

- Give each number a comparison, a direction, and a size: "Conversion fell from 4.2 percent to 3.6 percent (−0.6 percentage points) against the week before."
- State the sample size and the interval next to each key number (`DS-35`, `DS-36`).
- Words for the strength of the evidence:

| Word | Use when |
| --- | --- |
| "is consistent with" | the data does not contradict the statement; other causes are possible |
| "suggests" | a segment pattern or a correlation in time supports the statement |
| "shows" | an experiment or a comparison without confounders supports the statement |

- "Statistically significant" means: with no real effect, a difference of this size is rare. It does not mean that the effect is real or large. Write the interval.

## Charts

- Up to 7 categories: vertical bars. 8 to 15 categories: horizontal bars, sorted. More than 15: aggregate first.
- A maximum of 4 lines in one line chart. Label each line directly.
- The title states the finding. One note in the chart, with fewer than 10 words.
- No 3D chart. No pie chart with more than 5 parts. No pair of red and green without a second signal.
- Use the same scale for the same metric in two charts.
- Test: a reader gets the main message in 5 seconds.
- `DS-41` applies: label each axis with the unit and the sample size, and do not cut an axis to enlarge a difference.

## Impact estimate

- Added revenue = affected volume × lift × value per unit × time.
- Deliver a low, a base, and a high value. Do not name a fixed multiplier a confidence interval.
- Label the source of each input: measured, experiment, comparable case, benchmark, expert, estimate of the analyst.
- Show the result when the largest input is 50 percent worse.
- Check three errors: two initiatives claim the same effect, the new offer takes sales from an old offer, and a one-time effect counted as recurring.

## Dashboard specification

- One primary question in one sentence. Name the reader and the decision.
- 2 to 4 main numbers at the top left. A maximum of 10 to 12 metrics in total.
- Per metric: definition, source, owner, refresh time, and acceptable delay.
- The first version has 2 or 3 charts.
- Name an owner of the dashboard. Review a dashboard that nobody opened for 90 days.

## Assumption log

| Category | Validation |
| --- | --- |
| data | a query |
| business logic | a written confirmation of the stakeholder |
| statistics | a diagnostic test |
| technical | the log of the pipeline |

- Low confidence and critical impact: the assumption blocks the delivery.
- Low confidence and high impact: validate the assumption before the presentation.

## Checklist before delivery

- [ ] The analysis answers the question that the stakeholder asked.
- [ ] A second query or a second source confirms each key number.
- [ ] Three rows of the result match the source system.
- [ ] Each ratio has the correct denominator, and no division by zero occurs.
- [ ] The totals of the segments sum to the aggregate.
- [ ] The conclusion holds with one alternative method and without the outliers.
- [ ] The significance level is correct for the number of tests.
- [ ] More than one baseline is shown, for example the week before and the year before.
- [ ] The report contains no personal data.

Severity of a review finding: must correct (changes the conclusion), should correct, minor.

## After the delivery

- Compare the real effort with the plan.
- Keep 2 or 3 learnings that save more than 30 minutes the next time. Put them into this file or into the project wiki at once.

## Sources

- `nimrodfisher/data-analytics-skills` (MIT), https://github.com/nimrodfisher/data-analytics-skills, groups `04-data-storytelling-visualization`, `05-stakeholder-communication`, and `06-workflow-optimization`.

The text is our own wording. The source translates "statistically significant" as "a real effect". This file corrects that statement.
