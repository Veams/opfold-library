# PR-Reviews

Das Plugin listet die Reviews deiner Pull Requests und startet ein neues Review. Ein Agent prüft den Pull Request im Hintergrund. Er schreibt eine Zusammenfassung und die Befunde jeder Datei in die Review-Notiz. Du liest jeden Befund, wählst die guten aus und postest sie aus der Notiz auf GitHub.

![Die Zusammenfassung und die Befunde nach Datei in einer Review-Notiz](docs/review-note.png)

## Installieren

1. Öffne in Opfold die Ansicht Plugins und wähle den Tab **Plugin-Bibliothek**.
2. Suche **PR-Reviews** und wähle **Installieren**.
3. Schalte das Plugin ein.

Das Plugin hat eine Ansicht und eine Karte mit Code. Die App fragt vor dem Start des Codes nach diesen Berechtigungen:

- `vault.read:{{setting.reviewFolders}}`: die Review-Notizen in den Ordnern der Einstellung **Review-Ordner** lesen. Du gibst diese Berechtigung einmal frei. Wenn du der Einstellung später einen Ordner hinzufügst, kann das Plugin auch diesen Ordner lesen. Das Plugin kann die Einstellung nicht ändern.
- `notes.write:archived`: den Wert `archived` in der Frontmatter einer Notiz in diesen Ordnern setzen. Die Ansicht archiviert damit ein Review und stellt es wieder her. Das Plugin kann keinen anderen Wert und keinen Text einer Notiz ändern.
- `files.open`: eine Review-Notiz öffnen.
- `actions.open`: das Formular **Pull Request prüfen** öffnen und die laufenden Reviews sehen.
- `events:files:changed`: eine Review-Notiz neu zeigen, wenn der Agent sie ändert.

## Die Ansicht PR-Reviews

Wähle das Symbol des Plugins in der Symbolleiste. Die Ansicht zeigt eine Liste für jedes Projekt. Das neueste Review steht oben.

Jede Zeile zeigt den Titel, die Nummer, den Branch und das Datum des Pull Requests. Rechts stehen ein kleines Kästchen für jeden Schweregrad mit Befunden, zum Beispiel `1M 3L`, und das Urteil. Ein abgeschlossenes Review zeigt **Erledigt**. Ein Ladekreis zeigt ein Review, das gerade läuft. Wähle eine Zeile, um die Review-Notiz zu öffnen.

Das Suchfeld findet ein Review nach Titel, Nummer, Branch oder Projekt. Unter dem Suchfeld ändern zwei Filter und ein Schalter die Liste:

- **Status**: alle Reviews oder nur die Reviews, die laufen, die offen sind oder die erledigt sind. Jeder Chip zeigt seine Anzahl.
- **Projekt**: Wähle ein oder mehrere Projekte. Die Chips erscheinen nur, wenn die Reviews zwei oder mehr Projekte haben.
- **Gruppieren nach**: Projekt, Status, Urteil oder keine Gruppe. Das Urteil steht im Text einer Notiz. Eine Notiz ohne geladenen Text steht deshalb in der Gruppe **Nicht geladen**.

Die Liste zeigt die ersten 25 passenden Review-Notizen und liest nur den Text dieser Notizen. Wähle **Mehr laden**, um die nächsten 25 zu zeigen. Eine Änderung der Suche oder eines Filters beginnt wieder mit 25. Die Anzahlen der Filter enthalten alle Reviews, die nicht archiviert sind, auch bevor ihr Text geladen ist. Wenn eine Notiz nicht lädt, zeigt ihre Zeile **Erneut versuchen**.

### Ein Review archivieren

Wähle **Archivieren** in der Zeile eines Reviews. Das Plugin schreibt `archived: true` in die Frontmatter der Notiz. Die Notiz bleibt in ihrem Ordner, und ihr `status` ändert sich nicht. Ein Review, das gerade läuft, hat keine Schaltfläche **Archivieren**, weil sein Agent die Notiz schreibt.

Die Schaltfläche **Archivierte zeigen** unter der Liste zeigt die archivierten Reviews. Die Ansicht liest ihren Text erst nach diesem Klick, ebenfalls in Schritten von 25. Die Suche und die Filter gelten nicht für die archivierten Reviews. Wähle **Wiederherstellen**, um `archived: false` zu schreiben und das Review wieder in die Liste zu holen.

### Ungeprüfte Notizen

Die App liefert nicht die Frontmatter jeder Notiz, zum Beispiel wenn die Frontmatter größer als 4 KB ist oder wenn die Notiz ein Link ist. Die Ansicht weiß dann nicht, ob die Notiz ein Review ist oder ob sie archiviert ist. Sie liest eine solche Notiz nicht und zählt sie nicht mit. Die Schaltfläche **Ungeprüfte Notizen zeigen** unter der Liste zeigt die Dateinamen. Wähle einen Dateinamen, um die Notiz zu öffnen.

Die Ansicht liest die Ordner der Einstellung **Review-Ordner** und ihre Unterordner. Der Standard ist `04 Reviews`. Ein Projekt kann seine Reviews in einem eigenen Ordner haben, zum Beispiel `02 Projects/Shop/reviews`. Füge diesen Ordner der Einstellung hinzu, einen Ordner pro Zeile. Wenn die Ansicht einen Ordner nicht lesen kann, nennt sie den Ordner in einem Hinweis und listet die Reviews der anderen Ordner.

## So startest du ein Review

1. Öffne die Ansicht PR-Reviews.
2. Wähle **Pull Request prüfen**.
3. Wähle das Projekt und den Pull Request aus.
4. Wähle **Starten**.

Das Plugin erstellt zuerst die Review-Notiz. Danach läuft das Review im Hintergrund, und das Fenster bleibt auf seiner Ansicht. Die Ansicht zeigt den Lauf mit einem Ladekreis. Wenn das Review endet, zeigt die Zeile das Urteil und die Befunde.

Die Einstellung **Agent eines Reviews** wählt den Agenten, das Modell und den Aufwand des Reviews. Ohne Auswahl benutzt das Review den Agenten des Chats.

Bevor das Review startet, liest die App den Pull Request mit `gh`. Die Notiz bekommt das Repository, den Branch und den Basis-Branch in ihre Frontmatter. Der Prompt des Agenten bekommt den Abschnitt **Pull request**: die Fakten, die Beschreibung und die Commits. So holt der Agent sie nicht noch einmal.

## Die Review-Notiz

Die Notiz ist eine Zusammenfassung, die du von oben nach unten liest. Danach folgen die Befunde, sortiert nach Datei:

1. Der Block `pr-review`: eine Zeile mit den Fakten des Pull Requests, das Urteil in einem Satz und drei Antworten zum Pull Request.
2. **How the change works**: ein Mermaid-Diagramm des geänderten Codes.
3. **Risks**: die Risiken, die mehr als eine Datei betreffen.
4. **Findings by file**: ein Kasten für jede Datei. Der Kasten zeigt den Pfad der Datei und für jeden Befund die Zeile, den Code und den Kommentar. Die Kommentare ohne Zeile stehen am Ende im Kasten **Allgemeine Kommentare**.
5. Der Block `pr-actions`: die Leiste mit den Schaltflächen für den Pull Request.
6. **More**: eine geschlossene Karte für jeden Teil zum Nachschlagen: die Akzeptanzkriterien, die geänderten Dateien, die offenen Fragen und die Details des Reviews.

Der Skill `pr-code-review` schreibt diese Notiz. Das Plugin installiert den Skill.

### Die Zusammenfassung

Ein Block mit der Sprache `pr-review` zeigt die Zusammenfassung. Wähle das Repository und die Nummer in der Zeile mit den Fakten, um den Pull Request zu öffnen. Der erste Teil enthält die Felder. Danach folgen der Text des Urteils und die drei Antworten, jeweils nach einer Zeile mit `---`.

```pr-review
repo: acme/shop
pr: 42
verdict: changes
branch: feat/discount
base: main
author: octocat
files: 4
additions: 120
deletions: 8
critical: 0
high: 0
medium: 1
low: 2
note: 3
---
The total ignores the discount. The checkout thus charges too much for each discounted item.
---
- **Why is this PR necessary?** Ticket SHOP-12 asks for a discount at the checkout.
- **What problem does it solve?** A customer with a voucher gets the lower price.
- **Is there a cheaper alternative?** No. The discount must change the total.
```

| Feld | Werte |
| --- | --- |
| `verdict` | `changes` (Änderungen nötig), `comment` oder `approve`. |
| `branch`, `base`, `author`, `files`, `additions`, `deletions` | Die Fakten des Pull Requests. Jedes Feld ist optional. |
| `critical`, `high`, `medium`, `low`, `note` | Die Anzahl der Befunde jedes Schweregrads. |

### Die Karten der Befunde

Ein Befund ist ein Codeblock mit der Sprache `pr-comment`. Der erste Teil enthält die Felder. Danach folgen der Kommentar und der Code-Kontext, jeweils nach einer Zeile mit `---`. Die Karte zeigt die Zeile, den Code-Kontext und darunter den Kommentar.

Die benachbarten Karten einer Datei erscheinen als ein Kasten mit dem Pfad der Datei oben. Zwei Karten sind benachbart, wenn zwischen ihnen nur leere Zeilen stehen. Eine Überschrift oder ein Satz zwischen zwei Karten beginnt einen neuen Kasten.

```pr-comment
repo: acme/shop
pr: 42
id: 1
title: The total ignores the discount
severity: medium
priority: must fix
author: Principal Architect
path: src/cart.ts
line: 18
side: RIGHT
---
The total ignores the discount. Subtract the discount before the tax.
---
-  const total = price * quantity;
+  const total = (price - discount) * quantity;
```

Der Kopf des Kommentars zeigt das Kontrollkästchen, den Schweregrad, die Nummer und den Titel des Befunds. Rechts stehen die Priorität und der Reviewer. Eine Karte ohne Titel zeigt die Datei und die Zeile.

Ein Block mit der Sprache `pr-actions` zeigt die Schaltflächen für den Pull Request:

```pr-actions
repo: acme/shop
pr: 42
---
Select the comments above. Then post them.
```

| Schaltfläche | Wirkung |
| --- | --- |
| Kommentar kopieren | Kopiert den Text des Kommentars. |
| PR öffnen | Öffnet den Pull Request im Browser. |
| Auswahl posten | Postet die ausgewählten Kommentare eines Pull Requests als ein Review. Ein Kommentar zu einer Zeile kommt an diese Zeile. Jeder andere Kommentar kommt in den Text des Reviews. Die App fragt vor dem Posten nach. |
| PR freigeben | Gibt den Pull Request frei. Die App fragt vor der Freigabe nach. |

Ein Block mit der Sprache `pr-details` zeigt eine geschlossene Karte mit einem Titel und einer kurzen Zeile. Öffne die Karte, um das Markdown des zweiten Teils zu lesen:

```pr-details
title: Open questions
summary: 1 question
---
1. Does the discount apply to the shipping costs?
```

## Der Skill pr-code-review

Solange das Plugin aktiv ist, installiert es den Skill `pr-code-review` in den Skill-Ordner des Vaults. Der Skill prüft den Pull Request mit den Personas des Projekts, dem Principal Architect und den Coding Guidelines. Danach schreibt er die Review-Notiz.

- Ein Update des Plugins ersetzt jede Datei des Skills, die du nicht geändert hast. Eine Datei, die du geändert hast, bleibt, wie sie ist.
- Ein Vault eines älteren Starters für Entwicklung hat eine eigene Kopie des Skills. Wenn du diese Kopie nicht geändert hast, übernimmt das Plugin sie. Sonst behält der Vault seine Kopie. Um die Kopie des Plugins zu nutzen, führe `opfold plugin sync-skills --force pr-code-review` aus. Der Befehl ersetzt die Dateien der Kopie des Vaults.

## Prompt-Vorlagen

Solange das Plugin aktiv ist, listet das Plugin **Prompt-Vorlagen** zwei Vorlagen dieses Plugins:

- **GitHub-Kommentare bearbeiten**: Der Agent bearbeitet die Kommentare des Pull Requests auf GitHub. Vor einer wichtigen Entscheidung fragt er dich und gibt eine Empfehlung. Danach schließt er die Aufgabe ab.
- **Review-Kommentare bearbeiten**: Der Agent bearbeitet jeden Befund und jeden Kommentar der Review-Datei. Bei einem unklaren Punkt fragt er dich. Danach schließt er die Aufgabe ab.

## Einstellungen

| Einstellung | Bedeutung |
| --- | --- |
| Ordner für ein neues Review | Der Vault-Ordner für eine neue Review-Notiz. `{{reviews}}` ist der Review-Ordner des Projekts. |
| Review-Ordner | Die Ordner, die die Ansicht listet, ein Ordner pro Zeile. Das Plugin kann nur diese Ordner lesen. |
| Dateiname | Der Name einer Review-Notiz, mit Platzhaltern wie `{{number}}` und `{{slug}}`. |
| Review-Skill | Der Skill, den der Agent benutzt. |
| Agent eines Reviews | Der Agent, das Modell und der Aufwand eines Reviews im Hintergrund. Ohne Auswahl ist es der Agent des Chats. |
| Sub-Agenten | Ein Review ohne Sub-Agenten ist langsamer und verbraucht weniger Tokens. |

## Was das Plugin braucht

- Opfold mit der Berechtigung `notes.write:<key>`, der Methode `notes.setProperty` und dem Parameter `frontmatter` von `vault.list`. Eine ältere App lehnt diese Version mit dem Fehler „unknown permission“ ab und behält die installierte Version. Aktualisiere zuerst die App. Gib nach dem Update des Plugins seine Berechtigungen noch einmal frei.
- Opfold mit der Berechtigung `vault.read:{{setting.<key>}}`. Eine ältere App liest keinen Review-Ordner. Die Ansicht zeigt dann nur die laufenden Reviews.
- Opfold mit den Platzhaltern `{{pr.*}}` einer Aktion. Eine ältere App liest den Pull Request nicht vor dem Review. Dann liest der Agent ihn mit `gh pr view`.
- Opfold mit dem Karten-Layout `frame`. Eine ältere App zeigt die Zusammenfassung, die Befunde und die Leiste in eigenen Karten, mit weniger Design.
- Opfold mit dem Feld `agentSetting` einer Aktion. Eine ältere App ignoriert die Einstellung **Agent eines Reviews** und benutzt den Agenten des Chats.
- Die GitHub-CLI `gh` liegt in deinem PATH und ist angemeldet.
- Der Chat der App hat einen Agenten, oder die Einstellung **Agent eines Reviews** nennt einen.
