---
name: ml-training-run
description: plan, run, and record a model training run, a fine-tuning run, or a tuning study, and prepare the release of the model. use when the ML Training Expert persona gets a training task, or when the user asks to train or fine-tune a model, tune hyperparameters, fine-tune an embedding model, debug a training run that does not learn, compare a new model with the current model, or write a model card or a data sheet. do not use for an analysis of business data; use data-analysis for that.
---

# ML Training Run

The rules are in [[{{vault:slot.context}}/personas/ML Training Expert|ML Training Expert]] (`ML`) and [[{{vault:slot.context}}/personas/Data Scientist|Data Scientist]] (`DS`). This skill holds the workflow. Read both personas first when they are not in context.

## Sequence

1. **Goal and gate.** Write the question, the metric, and the release gate before the training (`DS-01`, `DS-02`, `ML-43`). Read `skills/ml-training-run/references/release-and-records.md` for the gate template.
2. **Data.** Read a sample by hand (`ML-01`). Fix the data set version and the splits (`DS-13`, `ML-02`).
3. **Baseline.** Score a simple baseline and the current model on the fixed benchmark (`DS-21`). For a fine-tuning run, score the base model on the task benchmark and on a general benchmark (`ML-35`).
4. **First run.** Build the full pipeline with a simple configuration. Run the defect checks. Read `skills/ml-training-run/references/training-process.md`, section "Defect checks".
5. **Tuning.** Run tuning rounds only when the first run works. Read `skills/ml-training-run/references/training-process.md`, section "Tuning round". Set the trial limit first (`ML-20`).
6. **Embedding model.** For the fine-tuning of an embedding model, read `skills/ml-training-run/references/embedding-fine-tuning.md` before step 4.
7. **Final proof.** Run the best configuration with different seeds (`ML-25`). Touch the test set one time (`DS-15`).
8. **Gate.** Fill the release gate. A failed gate ends the work with a negative result. Record it (`ML-55`).
9. **Records.** Write the run record, and for a release the model card and the data sheet.

## Run record

One immutable file per run in the `outputs/` folder of the project, or in the run folder of the repository. Never edit an old record (`DS-29`).

```markdown
# Run <id>: <one-line goal>

| Field | Value |
| --- | --- |
| Date | |
| Command | |
| Code version (commit) | |
| Data set and version | |
| Splits (counts) | |
| Base model | |
| Configuration | <file or values> |
| Seed | |
| Hardware | |
| Steps, time, cost | |
| Selected checkpoint | <step, reason> |

## Results
| Metric | Baseline | Current model | This run | Sample size | Spread |
| --- | --- | --- | --- | --- | --- |

## Curves and observations
## Decision
<accepted | rejected | not decided>, <reason>
```

## Limits

- Ask before a run that costs money or that uses more than the agreed time.
- Run one model at a time on the local computer. Do not use an accelerator device that nobody tested on this computer (`ML-59`, `ML-60`).
- Do not start a local LLM server to check a result.
- Never replace a model in production. The skill prepares the release, and the owner releases.
