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

Der Haupt-Checkout eines Repositorys ist nicht in der Liste.

## So entfernst du einen Worktree

1. Wähle die Papierkorb-Schaltfläche einer Zeile.
2. Wähle in der Zeile **Entfernen**, um zu bestätigen.

Das Plugin führt `git worktree remove` ohne die Option force aus. Git verweigert das Entfernen eines Worktrees mit
einer geänderten oder einer neuen Datei. Darum kann das Plugin keine Arbeit entfernen, die nicht committet ist. Der
Branch bleibt im Repository.

## Grenzen

- Das Plugin liest nur die Repositorys der Projekte dieses Vaults (den Wert `local` der Projektnotiz).
- Die Liste misst die Größen nicht von selbst, weil die Messung eines großen Ordners Sekunden dauert. Die Schaltfläche **Größen messen** misst einen Worktree nach dem anderen.
- Das Plugin löscht keinen Branch und bereinigt keinen Worktree, dessen Ordner fehlt.
