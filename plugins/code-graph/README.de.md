Das Plugin erstellt mit der CLI [CodeGraph](https://github.com/colbymchenry/codegraph) einen Code-Index eines Projekt-Repositorys. CodeGraph liest den Code mit tree-sitter und schreibt die Symbole, die Dateien und die Aufrufe in eine lokale SQLite-Datei. Mit dem Index findet ein Agent ein Symbol, seine Aufrufer und die Folgen einer Änderung mit einer Abfrage. Der Agent muss nicht jede Datei lesen.

Der Index ist für jedes Projekt optional. Nur ein Projekt mit `code_graph: true` in seiner Projektnotiz benutzt den Index. Die Skills des Vaults lesen diesen Wert über `opfold kit resolve project`.

## Was das Plugin braucht

Die CodeGraph-CLI muss auf dem Computer sein. Das Plugin installiert sie nicht. Wenn die CLI fehlt, zeigen die Einstellungen des Plugins diesen Befehl:

```bash
npm install -g @colbymchenry/codegraph
```

Die Projektnotiz braucht die Eigenschaft `local` mit dem Pfad des Repositorys.

## Installieren

1. Öffne in Opfold die Ansicht Plugins und wähle den Tab **Plugin-Bibliothek**.
2. Suche nach **Code Graph** und wähle **Installieren**.
3. Schalte das Plugin ein.

Das Plugin hat eine Ansicht und ein Dashboard-Widget mit Code. Die App fragt nach diesen Berechtigungen, bevor der Code läuft:

- `projects`: die Projekte auflisten und die Zeit der Index-Datei in einem Repository lesen.
- `projects.write:code_graph`: `code_graph` in einer Projektnotiz setzen.
- `commands`: die Befehle des Plugins, zum Beispiel `codegraph sync`, im Repository eines Projekts ausführen.
- `files.open`: eine Projektnotiz öffnen.

Das Plugin installiert den Skill `code-graph-index` in den Skill-Ordner des Vaults. Mit dem Skill erstellt oder synchronisiert ein Agent einen Index, wenn du im Chat danach fragst, zum Beispiel "indexiere den Code von SME Hub". Ein Vault des Developer-Starters hat diesen Skill schon. Wenn du diese Kopie nicht geändert hast, übernimmt das Plugin sie. Wenn du sie geändert hast, behält das Plugin deine Kopie.

## Ein Projekt einrichten

1. Öffne die Ansicht Projekte.
2. Wähle den Blitz-Button der Projektkarte.
3. Wähle **Code Graph einrichten**.

Das Menü zeigt **Code Graph einrichten** nur für ein Projekt mit einem Repository und ohne `code_graph: true`. Die Ansicht **Code Graph** hat denselben Eintrag im Menü jeder Zeile.

Die App führt diese Schritte ohne Agent aus. Die Projektkarte zeigt den Fortschritt und das Ergebnis.

1. Das Skript `prepare-repo.mjs` hält an, wenn der Pfad des Repositorys ein Git-Worktree ist. Sonst trägt es `.codegraph/` in die Datei `.git/info/exclude` des Repositorys ein. Die Datei `.gitignore` bleibt gleich.
2. `codegraph init` erstellt den Index.
3. Die App setzt `code_graph: true` in der Projektnotiz.

## Den Index synchronisieren

Der Blitz-Button einer Projektkarte mit `code_graph: true` zeigt **Code Graph synchronisieren**. Der Eintrag führt `codegraph sync` im Repository aus. Starte ihn nach einer großen Änderung des Haupt-Checkouts, zum Beispiel nach einem `git pull`.

## Die Ansicht Code Graph

Die Ansicht zeigt den Index jedes Projekt-Repositorys, der älteste Sync zuerst. Jede Zeile zeigt die Zeit des letzten Syncs und die Anzahl der Dateien, die sich danach geändert haben. Das Menü einer Zeile synchronisiert, baut neu oder entsperrt den Index und schaltet den Index für das Projekt ein oder aus. **Alle mit Änderungen synchronisieren** synchronisiert jedes Projekt mit geänderten Dateien.

## Das Dashboard-Widget

Wähle den Plus-Button des Dashboards und füge **Code-Graph-Aktualität** hinzu. Das Widget zeigt nur die Projekte mit geänderten Dateien oder mit einem fehlgeschlagenen Sync, jedes mit einem Button **Sync**. Wenn jeder Index aktuell ist, sagt das Widget das.

Du kannst mehr als eine Kopie hinzufügen. Wähle **Anpassen**, dann den Einstellungs-Button einer Kopie, und wähle ein Projekt. Diese Kopie zeigt dann nur dieses Projekt.

## Den Index in einer Agent-Session benutzen

Der Agent liest den Index über den MCP-Server von CodeGraph. Füge den Server einmal für jede Agent-CLI hinzu:

```bash
claude mcp add --scope user codegraph -- codegraph serve --mcp
```

```bash
codex mcp add codegraph -- codegraph serve --mcp
```

Eine Session im Vault startet nicht im Ordner des Repositorys. Darum muss der Agent in jedem Aufruf eines `codegraph_*`-Tools den Pfad des Repositorys als `projectPath` angeben.

## Grenzen

- Der Index ist nur im Haupt-Checkout des Repositorys. Das Plugin indexiert keinen Git-Worktree. Eine Abfrage zeigt darum den Code des Haupt-Checkouts, nicht den Code eines Task-Branches.
- Das Plugin synchronisiert den Index nicht nach jeder Änderung. CodeGraph aktualisiert den Index, wenn sein MCP-Server startet und während der Server läuft.
- Um den Index für ein Projekt auszuschalten, setze `code_graph: false` in der Projektnotiz. Um den Index zu löschen, führe `codegraph uninit "<Pfad des Repositorys>"` aus.
