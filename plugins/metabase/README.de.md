# Metabase

Das Plugin hält wiederkehrende Metabase-Abfragen als Notizen im Vault. Ein Agent beantwortet Fragen aus den Daten, führt die gespeicherten Abfragen aus und prüft die Abfrage-Notizen. Der Agent benutzt den Metabase-MCP-Server deiner Agent-CLI.

## Installieren

1. Öffne in Opfold die Ansicht Plugins und wähle den Tab **Plugin-Bibliothek**.
2. Suche **Metabase** und wähle **Installieren**.
3. Schalte das Plugin ein.

Das Plugin hat keinen Code. Es braucht keine Freigabe von Berechtigungen.

## Was es braucht

- Eine Metabase-Instanz mit dem MCP-Server. Siehe die [Metabase-MCP-Doku](https://www.metabase.com/docs/latest/ai/mcp).
- Den MCP-Server in deiner Agent-CLI, mit einer Anmeldung. Der Standardname des Servers ist `metabase`. Die Einstellung **MCP-Server** ändert den Namen.
- Für den Button **Erneut ausführen**: eine Opfold-Version mit der Kartenbutton-Art `action` ([Veams/opfold#195](https://github.com/Veams/opfold/pull/195)). Eine ältere Version zeigt den Button, aber der Button funktioniert nicht. Alle anderen Teile funktionieren auch in älteren Versionen.

Das Plugin speichert kein Token und kein Passwort. Die Agent-CLI hält die Anmeldung. Jeder Aufruf läuft mit den Metabase-Rechten der Person, die sich angemeldet hat.

## Aktionen

| Aktion | Eingaben | Was der Agent tut |
| --- | --- | --- |
| Metabase fragen | Projekt, Frage | Beantwortet die Frage aus den Daten. Zeigt die Abfrage und das Ergebnis. Fragt dann, ob er die Abfrage als Notiz speichert. |
| Neue Metabase-Abfrage | Projekt, Titel, Anfrage | Erstellt die Abfrage-Notiz. Schreibt die Abfrage, führt sie aus und schreibt das Ergebnis in die Notiz. |
| Gespeicherte Metabase-Abfragen ausführen | Eine oder mehrere Abfrage-Notizen | Führt jede Abfrage aus, vergleicht das Ergebnis mit dem letzten Ergebnis und aktualisiert die Notiz. |
| Metabase-Frage importieren | Projekt, Adresse oder ID, Titel | Erstellt eine Abfrage-Notiz für eine gespeicherte Frage und führt die Frage einmal aus. |
| Abfrage-Notizen prüfen | Projekt | Führt jede Abfrage-Notiz des Projekts mit einer Zeile aus. Schreibt einen Bericht mit jeder fehlgeschlagenen Abfrage. |

Jede Aktion öffnet eine Chat-Session mit dem Prompt. Lies den Prompt und sende ihn dann.

## Regeln des Agenten

Jeder Prompt gibt dem Agenten diese Regeln:

- Benutze nur die Lese-Tools des MCP-Servers. Rufe nie ein Tool auf, das schreibt.
- Sende nur `SELECT`-Anweisungen und `WITH … SELECT`-Anweisungen.
- Setze jeden Wert in einen Template-Tag des SQL, zum Beispiel `{{from_date}}`. Schreibe nie einen Wert in den SQL-Text.
- Lies zuerst das Glossar von Metabase. Ein Glossarbegriff gilt vor der Lesart des Agenten.
- Schreibe nur aggregierte Ergebnisse in den Vault. Schreibe nie eine Zeile mit personenbezogenen Daten.

Ein Prompt kann diese Regeln nicht erzwingen. Benutze ein Metabase-Konto nur mit Lesezugriff und begrenze seine Datenrechte in Metabase. Verbiete für eine geplante Session auch die schreibenden Tools in den Einstellungen deiner Agent-CLI.

## Die Abfrage-Notiz

Jede wiederkehrende Abfrage ist eine Notiz im Abfrage-Ordner eines Projekts. Der Standardordner ist `queries` im Projektordner.

| Teil | Inhalt |
| --- | --- |
| Frontmatter | `tags: [metabase-query]`, `project`, `cadence`, `lastRun`, `lastStatus`, `lastRows` |
| `## Query` | Ein `metabase-query`-Block |
| `## Definitions` | Die Bedeutung jeder Spalte und jede Annahme |
| `## Last result` | Das Ergebnis des letzten Laufs als Tabelle |
| `## Run log` | Eine Zeile für jeden Lauf: das Datum, der Status, die Anzahl der Zeilen und die Änderungen |

Der Block hat Felder in seinem ersten Teil. Eine Zeile mit nur `---` folgt. Dann folgt die Abfrage.

````markdown
```metabase-query
title: Orders per month
database: 1
kind: sql
params: from_date=2026-01-01
---
SELECT date_trunc('month', created_at) AS month, count(*) AS orders
FROM orders
WHERE created_at >= {{from_date}}
GROUP BY 1
ORDER BY 1
```
````

| Feld | Bedeutung |
| --- | --- |
| `title` | Der Titel der Karte. |
| `database` | Die ID der Metabase-Datenbank. Nötig für `sql` und `mbql`. |
| `kind` | `sql` läuft mit `execute_sql`. `mbql` läuft mit `execute_query`. `card` führt eine gespeicherte Frage mit `run_saved_question` aus. |
| `card` | Die ID einer gespeicherten Frage. Nötig für `card`. |
| `params` | Die Werte der Template-Tags als `name=value`. Ein Komma trennt zwei Werte. |
| `url` | Optional. Die Adresse der Frage in Metabase. |

Ein Block der Art `card` hat keinen Abfrageteil.

## Die Karte

Die Notiz zeigt den Block als Karte mit dem Titel, der Art, der Datenbank und den Parametern. Darunter zeigt die Karte die Abfrage.

| Button | Ergebnis |
| --- | --- |
| Erneut ausführen | Öffnet das Formular von **Gespeicherte Metabase-Abfragen ausführen** mit dieser Notiz. Du kannst die Auswahl ändern oder das Formular schließen. Die Aktion startet erst, wenn du **Starten** wählst. |
| Abfrage kopieren | Kopiert die Abfrage. |
| In Metabase öffnen | Öffnet die Frage im Browser. Der Button erscheint nur, wenn der Block `url` hat. |

## Prompt-Vorlagen

Solange das Plugin eingeschaltet ist, listet das Plugin **Prompt-Vorlagen** zwei Vorlagen dieses Plugins:

- **Letzte Metabase-Abfrage speichern**: Der Agent speichert die letzte Abfrage der Session als Abfrage-Notiz.
- **Diese Metabase-Abfrage erklären**: Der Agent erklärt die Abfrage der offenen Notiz. Er führt die Abfrage nicht aus.

## Einstellungen

| Einstellung | Bedeutung |
| --- | --- |
| MCP-Server | Der Name des Metabase-MCP-Servers in der Agent-CLI. |
| Abfrage-Ordner | Der Vault-Ordner für die Abfrage-Notizen. `{{projectRoot}}` ist der Ordner des Projekts. |
| Abfrage-Skill | Ein optionaler Skill des Vaults mit deinen eigenen Regeln für Abfragen. Der Agent benutzt ihn, wenn der Vault ihn hat. |
| Zeilen in einer Notiz | Die höchste Anzahl an Ergebniszeilen, die eine Abfrage-Notiz behält. |
