# Fine-Tuning of an Embedding Model

This file names the classes and the arguments of the Sentence Transformers library. Check a name against the installed version before you use it.

## Before the run

1. Score the base model on the fixed benchmark of the task (`DS-42` to `DS-48`).
2. Score the base model on a general benchmark. `NanoBEIREvaluator` needs no data of your own.
3. Decide if a fine-tuning run is necessary. A better base model, a better chunk size, or a threshold per model can meet the requirement at a lower cost.
4. Write the release gate: the minimum gain on the task benchmark and the maximum loss on the general benchmark.

## Base model

- Choose the base model by the language and the domain of the data. A multilingual text needs a multilingual base model.
- Compare the candidates on an embedding benchmark and on your own benchmark. A score on a general language benchmark does not predict the embedding quality.
- Check the license, the vector size, the maximum input length, and the speed on the target hardware.

## Loss by data shape

| Data | Loss | Note |
| --- | --- | --- |
| pairs (query, positive) without a label | `MultipleNegativesRankingLoss` | the other positives of the batch are the negatives |
| the same, with a small memory | `CachedMultipleNegativesRankingLoss` | permits a much larger batch at a lower speed |
| triplets with hard negatives | `MultipleNegativesRankingLoss` or `TripletLoss` | |
| pairs with a score from 0 to 1 | `CoSENTLoss` or `AnglELoss` | the documentation prefers both to `CosineSimilarityLoss` |
| pairs with the label 0 or 1 | `ContrastiveLoss` or `OnlineContrastiveLoss` | |
| single texts with a class | the `Batch...TripletLoss` family | needs 2 or more examples per class in a batch |
| scores of a teacher model | `MarginMSELoss` or `MSELoss` | distillation |
| shorter vectors are necessary | `MatryoshkaLoss` around the loss | for example 768, 512, 256, 128, 64 |

Data format: the label column has the name `label` or `score`. Each other column is an input, in the order of the columns. Remove each metadata column, because the trainer reads it as an input.

## Negatives in the batch

- With a loss that uses the batch as negatives, a larger batch gives more negatives and often a better model.
- Set the batch sampler `NO_DUPLICATES`. A duplicate text in one batch becomes a wrong negative.
- Gradient accumulation does not add negatives. Use the cached loss for a larger batch.
- Two different queries with the same correct answer in one batch give a wrong negative. Group or remove such pairs.

## Hard negatives

- A hard negative is a text that is similar to the query and is not a correct answer.
- Mine candidates with the current model (`mine_hard_negatives`).
- Exclude the candidates that score too high. They are often correct answers without a label. Two documented settings:
  - a relative margin: remove each candidate above 95 percent of the score of the positive
  - a rank range: skip the first 10 ranks, and take 5 negatives from the ranks 10 to 50 with a maximum score
- Use 10 or fewer negatives per query.
- Read 30 to 50 mined negatives by hand before the run. When many are correct answers, make the filter stricter.

## Settings for a first run

These values come from the examples of the documentation. Use them as a start, not as a result.

| Setting | Value |
| --- | --- |
| learning rate | 2e-5 |
| warmup | 10 percent of the steps |
| epochs | 1 |
| batch size | 16, or the largest size that the memory permits |
| evaluation and checkpoint | each 10 percent of the run |
| kept checkpoints | 2 |

## Evaluation during the run

- Use an evaluator that matches the task: `InformationRetrievalEvaluator` for search, `TripletEvaluator`, `EmbeddingSimilarityEvaluator`, or `BinaryClassificationEvaluator`.
- Add the general benchmark to each evaluation. It shows the loss of general quality during the run.
- Keep the validation queries out of the training data. Also keep near-duplicates of one document in one split (`DS-10`).
- Include queries without a match in the benchmark (`DS-43`).

## Risks

| Risk | Sign | Action |
| --- | --- | --- |
| loss of general quality | the task score rises and the general score falls | fewer steps, lower learning rate, more varied data |
| overfit on a small data set | the validation score falls after an early peak | select the early checkpoint; do not add epochs |
| wrong negatives | the loss does not fall, or the model separates correct answers | stricter filter for the mined negatives |
| score scale changes | the old similarity threshold gives different results | set the threshold again (`DS-48`) |
| the stored index does not fit the new model | search results are wrong after the release | build the index again as a part of the release (`ML-50`) |

## Sources

- Sentence Transformers documentation, https://sbert.net/docs/sentence_transformer/training_overview.html, https://sbert.net/docs/sentence_transformer/loss_overview.html, https://sbert.net/docs/package_reference/util/hard_negatives.html

The text is our own wording. The rule to refuse a model that loses on the general benchmark is our rule. The documentation pages that we read do not state it.
