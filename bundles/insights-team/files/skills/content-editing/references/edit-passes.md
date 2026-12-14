# Edit Passes

Read this file before the first pass. Run the passes in this order. One pass does one thing. After each pass, check that the earlier passes still hold.

## Pass 1: Structure

- The first paragraph states the main point.
- Each section has one idea. Each paragraph has one topic and a clear first sentence.
- The order of the sections follows the questions of the reader.
- Each heading names the content of its section.
- Steps are a numbered list. A comparison is a table.
- The text ends with the next step of the reader.

## Pass 2: Clarity

Mark the problems first. Then propose the changes.

- A sentence has one idea and the important information first.
- A sentence has a maximum of 25 words. An instruction has a maximum of 20 words.
- Each pronoun has one clear noun. If not, name the noun again.
- The condition stands before the instruction.
- Each technical term has an explanation at its first use.
- One term names one thing in the full text.
- A verb replaces a noun phrase: "decide", not "make a decision".
- The actor is the subject of the sentence.
- Each word is necessary. Remove the words of the delete list below.

## Pass 3: Facts and proof

- Each number, name, date, and quote matches its source (`CE-08`).
- Each statistic has its date or its year.
- Each claim has a source. If not, mark it with `[NEED: source for <claim>]`, make it weaker, or remove it.
- Each superlative ("best", "leading", "fastest") has proof or goes out.
- Each vague word becomes a number, a time, or an example from the source. Use only a number that the source gives.
- Each statement tells the reader why it is important for the reader.
- Each opinion has a named source.
- For a rate difference, write "percentage points".

Additional checks for an update of an old text:

- dates and statistics are current
- links work
- prices, product names, and feature names are current

## Pass 4: Voice

- The form of address is the same in the full text. Use the form of address of `{{vault:slot.context}}/Writing Style.md`.
- The text does not change between formal and casual.
- The text uses "we" or the company name, not both.
- The tone follows `{{vault:slot.context}}/Writing Style.md`.
- In a voice edit, the words and the emphasis of the author stay.

## Pass 5: Machine text patterns

Read `skills/content-editing/references/machine-text-patterns.md` and apply it.

## Pass 6: Language errors

- spelling and grammar
- punctuation, and no em dash
- one format for dates, numbers, and units. Use a date format that the reader cannot misread, for example `2026-12-08` or `8 December 2026`.
- one quote style
- the text of each link describes its target

## Word lists: English

Delete:

> very, really, extremely, incredibly, just, actually, basically, quite, absolutely, totally, obviously, of course, currently, a total of, as a matter of fact, at the end of the day, in due course, it should be understood, last but not least, the fact of the matter is

Replace:

| Word | Replacement |
| --- | --- |
| in order to | to |
| utilize, leverage | use |
| implement (a setting, a tool) | set up |
| facilitate | help |
| accomplish | do |
| additional | more |
| approximately | about |
| ascertain | find out |
| assistance | help |
| at the present time | now |
| with respect to | about |
| cease and desist | stop |

Replace with the fact, not with a synonym:

> innovative, cutting-edge, robust, seamless, powerful, world-class, best-in-class

Example: "a robust import" becomes "the import continues after a failed file and reports the file".

## Word lists: German

These entries are our own addition. The sources have no German list.

Delete:

> eigentlich, grundsätzlich, quasi, sozusagen, natürlich, selbstverständlich, durchaus, gewissermaßen, im Endeffekt, letztendlich, an dieser Stelle, in diesem Zusammenhang

Replace:

| Word | Replacement |
| --- | --- |
| zur Durchführung bringen | durchführen |
| eine Entscheidung treffen | entscheiden |
| in Anspruch nehmen | nutzen |
| zum jetzigen Zeitpunkt | jetzt |
| aufgrund der Tatsache, dass | weil |
| im Rahmen von | bei, in |
| zeitnah | the date |
| Mehrwert | the concrete benefit |

Replace with the fact:

> innovativ, ganzheitlich, nachhaltig, maßgeschneidert, zukunftssicher, state of the art

## German text: four scales

The Hamburg model of comprehensibility (Langer, Schulz von Thun, Tausch) rates a text on four scales. Use the scales as a last check of a German text.

| Scale | Target | Check |
| --- | --- | --- |
| Einfachheit (simple) | high | short sentences, common and concrete words, each term explained |
| Gliederung und Ordnung (structure) | high | logical order, paragraphs, headings, a summary |
| Kürze und Prägnanz (short) | medium | only the essential points, but not so short that the reader must guess |
| Anregende Zusätze (examples) | medium | one example or a direct address where it helps the goal |

The model is a rating, not a rule list. It gives no number limits.

## Sources

- `coreyhaines31/marketingskills`, skill `copy-editing` with `references/checklist.md`, `plain-english-alternatives.md`, and `content-refresh.md` (MIT), https://github.com/coreyhaines31/marketingskills
- US plain language guidelines, https://digital.gov/guides/plain-language/principles
- Google developer documentation style guide, https://developers.google.com/style/highlights
- Hamburg model: Langer, Schulz von Thun, Tausch, "Sich verständlich ausdrücken"

The source skill has seven passes. This file keeps the passes for clarity, voice, proof, and specific words. The passes for emotion and for risk removal are sales methods and are not a part of this file. The text is our own wording.
