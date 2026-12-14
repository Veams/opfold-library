# Analysis Methods

Read only the section of the method that you use.

Contents: [Experiment readout](#experiment-readout) · [Cohort and retention](#cohort-and-retention) · [Funnel](#funnel) · [Segments](#segments) · [Time series](#time-series) · [Root cause](#root-cause) · [Business metrics](#business-metrics) · [Data exploration](#data-exploration) · [SQL review](#sql-review)

## Experiment readout

Before the start, record:

- the hypothesis
- one primary metric and the guardrail metrics
- the smallest effect that is important for the decision (MDE)
- the traffic split, the duration, and the unit of the random assignment

Rules:

- Take the duration from a power calculation with alpha 0.05 and power 80 percent. Include at least one full week.
- Sample size per group for a rate: `n = 2 × (1.96 + 0.84)² × p × (1 − p) / d²`. `p` is the base rate and `d` is the absolute MDE. Example: `p` = 5 percent and `d` = 0.5 percentage points need about 29,800 users per group.
- Run the sample ratio check first: a chi-squared test of the real split against the planned split. With p < 0.01, do not interpret the result. Find the cause first.
- Causes of a wrong split: a bot filter on one side, a second assignment of one user, a trigger after the assignment, an old cache.
- Use a two-proportion z-test for rates and the Welch t-test for means.
- Report the absolute difference, the relative difference, and the 95 percent interval.
- Analyze one time, after the planned duration. An earlier stop makes the p-value invalid. A sequential test needs a method that someone planned before the start.
- With more than one metric or segment, correct the significance level, for example with the Bonferroni or the Holm method.
- The unit of the analysis must be the unit of the assignment. If not, use a method for clustered data.
- When the main business metric changes slowly, use an early metric that predicts it as the primary metric.

Decision:

| Result | Decision |
| --- | --- |
| Primary metric significant and positive, guardrails hold | ship |
| One guardrail fails | do not ship |
| Wrong split | repair the cause and run the test again |
| Not significant, and the interval excludes the MDE | no effect of the necessary size; do not ship |
| Not significant, and the interval includes the MDE | the test cannot decide; run it longer, or decide on other grounds and say so |

## Cohort and retention

- Agree the cohort key and the retention event with a product owner before the analysis. A passive event, for example a page view, is not a retention event.
- State the retention type:
  - bounded: active in period N
  - unbounded: active in period N or later
  - rolling: active in a window that ends at period N
- Reduce the events to one active flag per user and period.
- Compare cohorts only at the same period number. Mark each cell of a period that is not complete.
- Set a minimum cohort size, for example 100. Show a smaller cohort in gray, or exclude it.
- Report the retention per cohort, not only one pooled average.
- Period 0 must be 100 percent. A different value shows a data defect.
- Analyze the retention of users and the retention of revenue separately.
- Curve shapes to name in the report: flat after period N, continuous decline, newer cohorts better, newer cohorts worse, step at period N.

## Funnel

- The steps are in sequence. Count each user one time per step. Do not mix sessions and users.
- Each step is relative to the population of step 1.
- State the window type: open, limited by time, or by cohort. For a comparison of two periods, use the window by cohort.
- Report the conversion from step to step and the total conversion.
- Report the median time, the 75th percentile, and the 95th percentile between two steps.
- Rank each loss by the lost users multiplied by the value per user.
- Recovery value = lost users × conversion of the remaining steps × revenue per conversion. This value is an upper limit.
- Split the funnel by at least one segment before a conclusion: channel, device, new or returning, or plan.

## Segments

- Start with segments that the business already defined. Use clustering only to find new segments.
- Use 3 to 7 variables and 3 to 7 segments, with about 100 users or more per segment.
- Give each segment a business name, its size, its share, 3 to 5 metrics that separate it, and an action.
- Index = metric of the segment / metric of all users × 100. An index of 120 or more is high. An index of 80 or less is low.
- RFM: score recency, frequency, and monetary value from 1 to 5 each.
- Errors to check:
  - Simpson's paradox: the aggregate shows the opposite of each segment. Check the mix.
  - too many segments for the sample
  - size effect: compare rates, not absolute contributions
  - survivor effect: the data contains only the users who stayed

## Time series

- Use at least 2 full seasonal cycles and regular intervals.
- State if you applied a seasonal adjustment. If not, give the reason.
- Use a year-over-year comparison for a seasonal metric. A week-over-week value depends on the weekday mix. A month-over-month value depends on the length of the month.
- Classify the shape: step (look for a release or a pipeline change on that date), slow decline, repeated pattern, or spike with return.
- Check each anomaly against the event log: releases, campaigns, incidents, holidays.
- An anomaly limit must respect the season. Compare a value with the same weekday or the same season, not with a global mean. A global limit of 2 or 3 standard deviations marks normal seasonal values.
- For a one-time forecast, use the value of the same season one cycle before, or a rolling average. State the assumptions and a range.
- Check a forecast on the last 20 percent of the series that the forecast did not use.
- Do not use the mean absolute percentage error for a series with values near zero.

## Root cause

1. **Confirm the signal.** The pipeline is current. The definition did not change. A second independent source shows the change.
2. **Get the history.** Use at least 30 days. Plot at least 12 weeks.
3. **Find the start date** to within 1 or 2 days.
4. **Decompose the metric** into its factors, for example volume × price × mix, before you split by dimension.
5. **Split by dimension.** Contribution of a segment = change of the segment / total change. Separate the volume effect, the rate effect, and the mix effect.
6. **Write the hypotheses.** Each hypothesis has a cause, a predicted effect, and a test. Rank them by likelihood and by the ease of the test.
7. **Test.** Order of the evidence, strongest first: experiment, natural experiment, before and after without confounders, segment pattern, correlation in time.
8. **Confirm.** A cause is confirmed when it explains the start date, the size, and the affected population, and no other cause explains them as well.
9. **Report** each rejected hypothesis with the reason.

Confounder checks: the same weekday, the acquisition cohort, a change of the denominator.

## Business metrics

| Metric | Formula | Note |
| --- | --- | --- |
| Net revenue retention | (start + expansion − contraction − churn) / start | |
| Gross revenue retention | (start − contraction − churn) / start | maximum 100 percent |
| Lifetime value | revenue per account × gross margin / monthly churn | assumes constant churn; state the assumption |
| Payback period | acquisition cost / (revenue per account × gross margin) | in months |
| Quick ratio | (new + expansion) / (contraction + churn) | |

- State the churn of accounts and the churn of revenue separately.
- Record each definition that differs from this table (`DA-20`).
- Do not use an industry benchmark without its source.

## Data exploration

- Check zero against `NULL`. They do not have the same meaning.
- Mark a category with more than 90 percent share. The column has little information.
- Correlation of 0.8 or more: mark the pair. Correlation of 0.95 or more: the two columns probably measure the same thing.
- A symmetric distribution is not always a normal distribution. Do not use skew alone as the test.

## SQL review

These points add to `DS-61` to `DS-68`.

Correctness:

- `NOT IN` with a subquery that can return `NULL`. Use `NOT EXISTS`.
- an implicit type conversion in a join or a filter
- two joins on one key that is not unique on both sides. Aggregate one side first.
- `DISTINCT` that hides a fan-out. Correct the join.
- a filter in `WHERE` that changes an outer join into an inner join

Performance:

- a function on a filtered column. Use a range filter.
- a correlated subquery in `SELECT`

Style:

- a number without a comment
- more than 3 levels of nested queries
- a fixed date in the query text. Use a parameter.
- a sample without a seed

## Sources

- `nimrodfisher/data-analytics-skills` (MIT), https://github.com/nimrodfisher/data-analytics-skills, groups `01-data-quality-validation` and `03-data-analysis-investigation`, mainly their `references/` files.

The text is our own wording. We corrected these points of the source:

- The sample size example of the source is too small by the factor 2. The formula above is the correct one.
- The source says "not significant: do not ship". The table above separates a test without power from a test that excludes the effect.
- The source gives three different anomaly limits and none respects the season. The time series section replaces them.
- The source gives a lifetime value formula without the gross margin in one file. The table above includes the margin.
- The source has no rule for more than one test and only one sentence about an early stop. Both rules are our addition.
