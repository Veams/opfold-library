# Insights team

A bundle for Opfold. It adds a team for data analysis, model training, and text editing.

## Content

| Kind | Name | Target in the vault |
| --- | --- | --- |
| Persona | Data Analyst (`DA`, 68 rules) | `<context>/personas/Data Analyst.md` |
| Persona | ML Training Expert (`ML`, 68 rules) | `<context>/personas/ML Training Expert.md` |
| Persona | Content Editor (`CE`, 50 rules) | `<context>/personas/Content Editor.md` |
| Persona | Data Scientist (`DS`, 74 rules), the base of the two data personas | `<context>/personas/Data Scientist.md` |
| Persona | Principal Architect (`AR`, 56 rules), the lead of the team | `<context>/personas/Principal Architect.md` |
| Skill | `data-analysis` | `skills/data-analysis/` |
| Skill | `metric-definition` | `skills/metric-definition/` |
| Skill | `ml-training-run` | `skills/ml-training-run/` |
| Skill | `content-editing` | `skills/content-editing/` |
| Team | Insights, with its five members | `.opfold/teams/insights.yaml` |

`<context>` is the context folder of the vault, for example `00 Context`.

## Team

| Member | Persona | Agent, model, effort | Role |
| --- | --- | --- | --- |
| `architect` | Principal Architect | claude, opus, xhigh | lead |
| `scout` | none | claude, sonnet, high | scout |
| `data-analyst` | Data Analyst | claude, sonnet, high | member |
| `ml-trainer` | ML Training Expert | codex, gpt-6.1-sol, high | member |
| `content-editor` | Content Editor | claude, sonnet, medium | member |

The budget is 3 rounds and 6 consults, with no token limit.

## Install

This bundle is the folder `bundles/insights-team/` of the Opfold library `Veams/opfold-library`. The tag `bundles/insights-team/v1.0.0` marks the version 1.0.0.

In the app, open **Bundles**, select **Add a bundle**, and search for **Insights team** in the section **Opfold library**.

With the CLI:

```sh
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/insights-team#bundles/insights-team/v1.0.0' --dry-run yes
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/insights-team#bundles/insights-team/v1.0.0'
```

The first command shows each resource and each conflict. The second command installs.

Warning: `--dry-run` needs the value `yes`. Without the value, the command installs.

A vault that installed the bundle from the old folder `insights-team/` has no update path to the new folder. Remove the bundle and add it again from the new address.

## Requirements

- The Claude CLI for four members and the Codex CLI for `ml-trainer`. Change the agent or the model of a member in the Teams area when the vault uses other agents.
- `<context>/Writing Style.md`. The base starter of Opfold creates this file. The Content Editor applies it to each text.

## Notes

- **Existing files:** the install skips each file that the vault has already, for example the Data Scientist and the Principal Architect of the developer starter. The skipped copies are the same rules with the same ids.
- **Members:** the team file holds its members itself. The first save of the team in the Teams area moves the members into `.opfold/members.json`. A member with the same id in the vault keeps its own values.
- **Teams folder:** the team file goes into `.opfold/teams/`. A vault with another teams folder needs a manual move of the file.
- **Persona index:** the install does not change `<context>/Personas.md`. The resolver finds each persona in the personas folder without the index.
- **Persona skills:** each persona names its skills in its section `## Skills`, with a load condition for each skill.

## Sources

The rules are our own wording of these sources. Each reference file names its sources.

- `nimrodfisher/data-analytics-skills` (MIT)
- `coreyhaines31/marketingskills` (MIT)
- `blader/humanizer` (MIT)
- Google Research, Deep Learning Tuning Playbook (CC BY 4.0)
- Andrej Karpathy, "A Recipe for Training Neural Networks"
- Google, "Rules of Machine Learning"
- Sentence Transformers documentation
- Mitchell et al., "Model Cards for Model Reporting", and Gebru et al., "Datasheets for Datasets"
- US plain language guidelines, Google developer documentation style guide, Hamburg model of comprehensibility

## Versions

| Version | Date | Change |
| --- | --- | --- |
| 1.0.0 | 2026-12-08 | First version |
