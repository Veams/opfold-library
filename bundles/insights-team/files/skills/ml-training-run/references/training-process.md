# Training Process

Contents: [First configuration](#first-configuration) · [Defect checks](#defect-checks) · [Batch size](#batch-size) · [Tuning round](#tuning-round) · [Curves](#curves) · [Step budget and checkpoints](#step-budget-and-checkpoints) · [A run that is not stable](#a-run-that-is-not-stable)

## First configuration

- Use the architecture of the nearest paper or of the library documentation for the same task.
- Use the most common optimizer for the task. Adam with a learning rate of 3e-4 is a tolerant first choice for training from the start. A fine-tuning run uses a lower rate, for example 2e-5.
- Start with a constant learning rate, a small model, and no augmentation.
- The first configuration must only be clearly better than chance on the validation set.
- Do not copy a decay schedule from a different setup. A schedule in epochs can reduce the rate to zero too early.

## Defect checks

Run these checks before the first long run. Each check is quick.

| # | Check | Expected result | When it fails |
| --- | --- | --- | --- |
| 1 | Loss before the first step | near `-log(1/n)` for `n` classes | wrong initial values or wrong loss |
| 2 | Bias of the last layer set to the base rate | the first prediction equals the base rate | slow start, curve with a sharp bend |
| 3 | Train on one batch of 2 to 16 examples | loss near zero | a defect in the model, the loss, or the labels |
| 4 | Train with all inputs set to zero | worse than with real inputs | the model does not read the inputs |
| 5 | Decode the tensors directly before the model call | the text or the image is correct | a defect in preprocessing or augmentation |
| 6 | Predictions on one fixed batch during the run | they change smoothly | strong jumps show a bad learning rate |
| 7 | Larger model | lower training loss | a defect in the pipeline |
| 8 | Fixed model, loaded in training and in production | the same score | a difference in preprocessing or export |

## Batch size

- Do not tune the batch size for the validation quality. Use the largest size that fits the hardware and still raises the throughput.
- Find the possible sizes with short runs at powers of 2 until the memory fails.
- When twice the batch does not give almost twice the throughput, the input pipeline limits the run. Correct the pipeline first.
- Tune the learning rate and the regularization again after each change of the batch size.
- Gradient accumulation gives no gain in throughput. Use it only when a larger effective batch is necessary and the memory is the limit.

## Tuning round

One round has four steps:

1. **Goal.** One narrow goal. Most rounds have the goal to learn something, not to get the best score.
2. **Design.** Sort the parameters:

| Class | Meaning | Example |
| --- | --- | --- |
| under test | the effect that the round measures | "weight decay: yes or no" |
| tuned for each value | tuned again for each value of the parameter under test | learning rate, strength of the weight decay |
| fixed | not changed in this round | architecture, batch size |

3. **Run.** Random or quasi-random search inside a fixed search space. Each trial has the same step budget.
4. **Decide.** Read the curves. Then decide if the change stays.

Rules:

- The parameters of the optimizer are of the class "tuned for each value" in most rounds.
- The learning rate of a different optimizer is a different parameter. Do not use the old range again.
- Best trial at the border of the search space: make the space wider and run the study again.
- Many trials diverge: change the search space or look for a defect.
- A study with few trials has a large spread. With 6 trials, the best value is mostly luck.
- Before you accept a change, run the best trial with 3 to 5 seeds. The gain must be larger than the spread of the seeds.
- Use a Bayesian search only for the last study, after the search space is stable.
- Each fixed parameter limits the conclusion. Write this limit into the study record.

With a small compute budget:

- Tune in 1 to 3 rounds. Use short runs first, about 10 percent of the final length. Then make a few long runs.
- The warmup length and the initial values transfer from a short run to a long run. The learning rate schedule does not. Tune the schedule again in the long runs.

Study record: name, goal, link to the configuration, count of trials, best validation result, spread of the seeds, command, decision.

## Curves

Plot the training curve and the validation curve of the best trials of each study.

| Curve shows | Meaning | Action |
| --- | --- | --- |
| validation error rises while training error falls | overfit | add regularization or data, then compare again |
| large changes from step to step late in the run | noise | larger batch, more validation data, or a decay of the learning rate |
| still improves at the end | the run is too short | train longer |
| flat long before the end | the run is too long | reduce the steps |
| training loss rises | a defect | stop and look for the defect |
| a periodic pattern in the validation metric | overlap of train and test data, or a bad shuffle | check the splits and the shuffle |

## Step budget and checkpoints

- Do not tune the count of steps inside a study. Use one value for all trials.
- Best checkpoint always in the first 10 percent of the run: the budget is too large.
- Best checkpoint always in the last 25 percent: train longer, and tune the decay again.
- Train for a fixed count of steps. Save a checkpoint at each evaluation and keep the best 2 to 5. Select the checkpoint after the run by the validation metric.
- Evaluate at fixed step intervals, not at time intervals.
- Use a small validation set when the evaluation runs often. Keep the full validation set for the end of the run.
- Save the predictions for a fixed set of single examples at each evaluation.
- For a small class, log the count of correct examples.

## A run that is not stable

1. Sweep the learning rate. When rates just above the best rate diverge, the run is near the limit.
2. Run about 500 steps at twice the best learning rate. Evaluate at each step to find an early failure.
3. Add a warmup. Keep the warmup at 10 percent of the steps or less.
4. Log the gradient norm. Set the clip threshold at the 90th percentile of the norm.
5. When the clip changes more than 50 percent of the updates, lower the learning rate.

## Sources

- Google Research, "Deep Learning Tuning Playbook" (CC BY 4.0), https://github.com/google-research/tuning_playbook
- Andrej Karpathy, "A Recipe for Training Neural Networks", https://karpathy.github.io/2019/04/25/recipe/
- Martin Zinkevich, "Rules of Machine Learning", https://developers.google.com/machine-learning/guides/rules-of-ml

The text is our own wording. The seed count of 3 to 5 and the checkpoint count of 2 to 5 are our values. The sources give no fixed number.
