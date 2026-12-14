# Release and Records

## Release gate

Write the gate before the training. Fill it after the final run.

```markdown
# Release gate: <model>, <date>

**Decision that the model supports:** <...>
**Current model:** <name, version>   **New model:** <name, version, run id>

| Criterion | Threshold (set before the run) | Current | New | Pass |
| --- | --- | --- | --- | --- |
| Task benchmark: <metric> | <minimum gain> | | | |
| General benchmark: <metric> | <maximum loss> | | | |
| Slice: <language or case type> | no slice worse than <value> | | | |
| Cases without a match | <maximum false hits> | | | |
| Speed on the target hardware | <maximum time> | | | |
| Memory and size | <maximum> | | | |
| Cost per 1,000 calls or per rebuild | <maximum> | | | |
| Spread over seeds | gain larger than the spread | | | |

**Output difference:** <share of different outputs on N real inputs>, sample read by <name>
**Same output in training and in production:** <yes | no>
**Step back to the current model tested:** <yes | no>, <how>
**Rebuild of stored results:** <index, cache>, time <...>, cost <...>
**Decision:** <release | no release | owner decides>, by <name>
```

Rules:

- A criterion without a threshold is not a criterion.
- One failed criterion means no release, or a written decision of the owner.
- Compare the old and the new model on the same inputs, the same hardware, and the same settings (`DS-46`).
- A model compared with itself must give a difference near zero. Run this check one time to test the comparison.

## Checks for a small team

One short test per line is enough. A test that runs automatically is better than a manual test with a note.

| Area | Check |
| --- | --- |
| Data | the columns have the expected type and share of filled values |
| Data | no field that the model must not use: personal data, a label from the future |
| Model | the configuration is in version control and someone reviewed it |
| Model | a simple baseline exists and the model is better |
| Model | the result per important slice is known |
| Pipeline | a second run gives the same numbers (`DS-32`) |
| Pipeline | one test runs the full pipeline on a small sample |
| Pipeline | the exported model gives the same output as the model in training |
| Release | the step back to the old model works |
| Operation | the statistics of the input data are logged and compared with the training data |
| Operation | the output contains no empty or invalid values |
| Operation | the age of the model and the date of the next benchmark run are known |

## Three gaps

Measure these gaps to find the place of a problem:

| Gap | Meaning |
| --- | --- |
| training data against validation data | normal; a large gap is an overfit |
| validation data against newer data | the data changes with time; set the interval of a new training |
| newer data against production | a defect in the pipeline; training and production do not get the same input |

## Model card

```markdown
# Model card: <name> <version>

**Owner:** <...>   **Date:** <...>   **Run record:** <link>   **License:** <...>

## Purpose
<the task and the users>

## Out of scope
<uses that the model is not for>

## Model
<base model, method, main parameters, vector size, maximum input>

## Data
<training set and version, evaluation set and version, preprocessing; link to the data sheet>

## Metrics
| Metric | Value | Sample size | Spread | Threshold for use |
| --- | --- | --- | --- | --- |

## Results per slice
| Slice | Metric | Value | Sample size |
| --- | --- | --- | --- |

## Limits and recommendations
<known failures, conditions with a worse result, the similarity threshold to use, the date of the next check>
```

The sections "Out of scope" and "Threshold for use" are mandatory.

## Data sheet

```markdown
# Data sheet: <data set> <version>

**Owner:** <...>   **Date:** <...>

## Content
<what one row is, the count of rows, the classes and their counts, sample or full set>

## Collection
<source, method, time range, sampling>

## Preparation
<filters, removal of duplicates, labeling method, label guide, label agreement; where the raw data is>

## Known problems
<missing parts, noise, bias, duplicates>

## Rules of use
**License:** <...>   **Personal data:** <yes | no, kind>   **Do not use for:** <...>

## Maintenance
<owner, update rule, old versions, retention limit>
```

## Sources

- Mitchell et al., "Model Cards for Model Reporting", https://arxiv.org/abs/1810.03993
- Gebru et al., "Datasheets for Datasets", https://arxiv.org/abs/1803.09010
- Martin Zinkevich, "Rules of Machine Learning", https://developers.google.com/machine-learning/guides/rules-of-ml
- Breck et al., "The ML Test Score", https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/

The text is our own wording. Both templates are a short form of the papers for a small team. The check table follows the four areas of the ML Test Score. We did not compare the table with the paper line by line in this session.
