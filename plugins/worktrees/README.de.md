# Worktrees

Ein Workflow-Lauf erstellt einen Git-Worktree für eine Aufgabe mit `worktree: true`. Die Worktrees bleiben nach dem
Ende der Aufgabe auf der Festplatte. Dieses Plugin listet sie auf. So siehst du, welcher Worktree alt ist und wie viel
Platz er belegt.

## Installieren

1. Öffne in Opfold die Ansicht Plugins und wähle den Tab **Plugin-Bibliothek**.
2. Suche **Worktrees** und wähle **Installieren**.
3. Das Plugin hat eine Ansicht mit Code. Schalte **Plugins mit Code in diesem Vault erlauben** ein.
4. Schalte das Plugin ein und bestätige seine Berechtigungen: `worktrees` und `files.open`.

## Was die Ansicht zeigt

Eine Zeile pro Worktree in jedem Projekt-Repository:

| Wert | Quelle |
| --- | --- |
| Branch | `git worktree list` des Repositorys |
| Aufgabe | Die Aufgabe im Projekt, deren Wert `branch` dem Branch des Worktrees entspricht. Wähle die Zeile, um die Aufgabendatei zu öffnen. |
| Größe | Die Größe des Ordners auf der Festplatte, nachdem du **Größen messen** gewählt hast |
| Alter | Das Datum des letzten Commits im Worktree |
| Änderungen | Die Zahl der geänderten und der neuen Dateien (`git status`) |

Der Haupt-Checkout eines Repositorys ist nicht in der Liste. Oben zeigt die Ansicht die Zahl aller Worktrees, der
sauberen Worktrees, der geänderten Worktrees und die gemessene Größe.

## So entfernst du einen Worktree

1. Wähle die Papierkorb-Schaltfläche einer Zeile.
2. Wähle in der Zeile **Entfernen**, um zu bestätigen.

Das Plugin führt `git worktree remove` ohne die Option force aus. Git verweigert das Entfernen eines Worktrees mit
einer geänderten oder einer neuen Datei. Darum kann das Plugin keine Arbeit entfernen, die nicht committet ist. Der
Branch bleibt im Repository.

## So entfernst du alle sauberen Worktrees

1. Wähle oben in der Ansicht **Alle sauberen entfernen**. Die Schaltfläche zeigt die Zahl der sauberen Worktrees.
2. Wähle **Alle entfernen**, um zu bestätigen.

Das Plugin entfernt die sauberen Worktrees nacheinander mit demselben Git-Befehl. Ein Worktree mit einer geänderten
oder einer neuen Datei bleibt. Wenn Git einen Worktree verweigert, zeigt die Ansicht den Fehler, und das Plugin macht
mit dem nächsten Worktree weiter.

## Theme

Die Ansicht nutzt die Farben des Opfold-Themes und hat einen transparenten Hintergrund. Sie wechselt mit dem hellen und
dem dunklen Theme der App.

## Grenzen

- Das Plugin liest nur die Repositorys der Projekte dieses Vaults (den Wert `local` der Projektnotiz).
- Die Liste misst die Größen nicht von selbst, weil die Messung eines großen Ordners Sekunden dauert. Die Schaltfläche **Größen messen** misst einen Worktree nach dem anderen.
- Das Plugin löscht keinen Branch und bereinigt keinen Worktree, dessen Ordner fehlt.
