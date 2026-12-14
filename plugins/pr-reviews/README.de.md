# PR-Reviews

Das Plugin startet das Review eines Pull Requests und zeigt die Ergebnisse als Karten. Du liest jedes Ergebnis, wählst die guten aus und postest sie aus der Notiz auf GitHub.

![Review-Karten in einer Review-Notiz](docs/review-cards.png)

## Installieren

1. Öffne in Opfold die Ansicht Plugins und wähle den Tab **Plugin-Bibliothek**.
2. Suche **PR-Reviews** und wähle **Installieren**.
3. Schalte das Plugin ein.

## So startest du ein Review

1. Schalte das Plugin ein. Danach erscheint sein Symbol in der Symbolleiste.
2. Wähle das Symbol. Gehe dann zu **Pull Request prüfen**.
3. Wähle das Projekt und den Pull Request aus.
4. Wähle **Starten**.

Das Plugin erstellt zuerst die Review-Notiz. Danach startet eine Chat-Session, und der Agent schreibt seine Ergebnisse in diese Notiz.

## Die Karten

Ein Ergebnis ist ein Codeblock mit der Sprache `pr-comment`. Der erste Teil enthält die Felder. Danach folgen der Kommentar und der Code-Kontext, jeweils nach einer Zeile mit `---`.

```pr-comment
repo: acme/shop
pr: 42
path: src/cart.ts
line: 18
kind: suggestion
---
The total ignores the discount. Subtract the discount before the tax.
---
-  const total = price * quantity;
+  const total = (price - discount) * quantity;
```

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


## Prompt-Vorlagen

Solange das Plugin aktiv ist, listet das Plugin **Prompt-Vorlagen** zwei Vorlagen dieses Plugins:

- **GitHub-Kommentare bearbeiten**: Der Agent bearbeitet die Kommentare des Pull Requests auf GitHub. Vor einer wichtigen Entscheidung fragt er dich und gibt eine Empfehlung. Danach schließt er die Aufgabe ab.
- **Review-Kommentare bearbeiten**: Der Agent bearbeitet jedes Ergebnis und jeden Kommentar der Review-Datei. Bei einem unklaren Punkt fragt er dich. Danach schließt er die Aufgabe ab.

## Einstellungen

| Einstellung | Bedeutung |
| --- | --- |
| Review-Ordner | Der Vault-Ordner für die Review-Notizen. |
| Dateiname | Der Name einer Review-Notiz, mit Platzhaltern wie `{{number}}` und `{{slug}}`. |
| Review-Skill | Der Skill, den der Agent benutzt. |
| Sub-Agenten | Ein Review ohne Sub-Agenten ist langsamer und verbraucht weniger Tokens. |

## Was das Plugin braucht

Die GitHub-CLI `gh` liegt in deinem PATH und ist angemeldet.
