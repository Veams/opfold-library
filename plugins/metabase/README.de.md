# Metabase

Das Plugin hält wiederkehrende Metabase-Abfragen als Notizen im Vault. Ein Agent beantwortet Fragen aus den Daten, führt die gespeicherten Abfragen aus und prüft die Abfrage-Notizen. Der Agent benutzt den Metabase-MCP-Server deiner Agent-CLI.

## Installieren

1. Öffne in Opfold die Ansicht Plugins und wähle den Tab **Plugin-Bibliothek**.
2. Suche **Metabase** und wähle **Installieren**.
3. Das Plugin hat eine Ansicht mit Code. Schalte **Plugins mit Code in diesem Vault erlauben** ein.
4. Schalte das Plugin ein und bestätige seine Berechtigungen.

| Berechtigung | Wozu die Ansicht sie braucht |
| --- | --- |
| `vault.write:` für jeden Projekt-Ordner der Vault-Starter: `02 Projects`, `02 Projekte`, `02 Initiatives`, `02 Initiativen`, `02 Areas`, `02 Bereiche`, `02 Courses`, `02 Kurse` | Die Ansicht liest die Abfrage-Notizen im Abfrage-Ordner jedes Projekts. Der Button **Löschen** löscht eine Abfrage-Notiz. Die Ansicht ändert keine andere Datei. |
| `files.open` | **Die Notiz öffnen** zeigt eine Notiz im Dateibereich. |
| `actions.open` | Die Buttons der Ansicht öffnen das Formular einer Aktion. Die Aktion startet erst, wenn du **Starten** wählst. |
| `events:files:changed` | Die Ansicht liest die Notizen neu, wenn ein Agentenlauf eine Notiz ändert. |

Die Ansicht hat keinen Netzwerkzugriff. Sie liest die Notizen und löscht eine Notiz erst nach deiner Bestätigung.

## Metabase verbinden

1. Öffne **Einstellungen → Verbindungen** und füge einen Remote-MCP-Server mit dem Namen `metabase` und der Adresse deines Servers hinzu, zum Beispiel `https://metabase.example.com/api/metabase-mcp`.
2. Wähle **Anmelden** und melde dich im Browser bei Metabase an. Der Schlüsselbund des Systems speichert die Tokens.
3. Behalte `metabase` in der Einstellung **MCP-Server** des Plugins. Die Einstellung enthält den Namen, nicht die Adresse.

Ein MCP-Server deiner Agent-CLI mit demselben Namen funktioniert auch. Siehe die [Metabase-MCP-Doku](https://www.metabase.com/docs/latest/ai/mcp).

## Was es braucht

- Eine Metabase-Instanz mit dem MCP-Server.
- Eine Opfold-Version mit der Kartenbutton-Art `action` und der Host-Methode `actions.open` ([Veams/opfold#195](https://github.com/Veams/opfold/pull/195)). In einer älteren Version funktionieren **Erneut ausführen** und die Buttons der Ansicht nicht.
- Für Hintergrundläufe und die Laufanzeige: eine Opfold-Version mit dem Aktionsfeld `background` und der Host-Methode `actions.runs` ([Veams/opfold#204](https://github.com/Veams/opfold/pull/204)). In einer älteren Version öffnet jede Aktion wie bisher den Chat, und die Ansicht zeigt keine Laufanzeige.
- Für den Composer und das Diagramm der Karte: eine Opfold-Version mit der Berechtigung `actions.start` und den Abschnitt-Formaten `code` und `chart` ([Veams/opfold#205](https://github.com/Veams/opfold/pull/205)). Eine ältere Version kann diese Version des Plugins nicht laden, weil sie die Berechtigung `actions.start` nicht kennt.
- Für den Button **Löschen**: eine Opfold-Version mit der Host-Methode `vault.delete` ([Veams/opfold#201](https://github.com/Veams/opfold/pull/201)). Eine ältere Version zeigt eine Meldung. Lösche die Notiz dann im Datei-Panel.
- Die Ansicht findet die Projekte im Projekt-Ordner des Vault-Starters, zum Beispiel `02 Projekte`, `02 Initiativen`, `02 Bereiche` oder `02 Kurse`, auf Englisch oder Deutsch. Die Einstellung **Projekt-Ordner** nennt einen Ordner. Ist die Einstellung leer, liest die Ansicht jeden Starter-Projekt-Ordner, den der Vault hat. Das Plugin hat nur für diese Ordner eine Berechtigung. Ein Vault mit einem anderen Projekt-Ordner zeigt eine Meldung in der Ansicht. Die Aktionen und die Karten funktionieren trotzdem.

Das Plugin speichert kein Token und kein Passwort. Die Agent-CLI hält die Anmeldung. Jeder Aufruf läuft mit den Metabase-Rechten der Person, die sich angemeldet hat.

## Die Ansicht

Das Symbol des Plugins öffnet die Ansicht im Hauptbereich:

- Die Chips oben zeigen die Anzahl der Abfrage-Notizen, die fehlgeschlagenen Notizen, die laufenden Läufe, das Datum des letzten Laufs und den MCP-Server. Ein Klick auf den Chip der fehlgeschlagenen Notizen zeigt sie. Ein Klick auf den Chip der Läufe öffnet den Tab **Läufe**. Der Tooltip des Server-Chips nennt den Abfrage-Ordner.
- Der Composer unter den Chips startet eine Aktion des Plugins: **Fragen**, **Neue Abfrage**, **Importieren** und **Prüfen**. Ein Klick auf das Feld oder auf einen Modus öffnet das Formular des Modus in der Ansicht. Eine Frage und eine Anfrage bekommen ein Textfeld über die ganze Breite. **Cmd+Enter** oder **Strg+Enter** startet die Aktion. **Esc** schließt das Formular.
- **Fragen** öffnet den Chat, weil die Antwort im Chat steht. **Neue Abfrage** und **Importieren** laufen im Hintergrund, und die Ansicht zeigt die neue Notiz. **Prüfen** läuft verborgen und schreibt einen Bericht in den Ausgabe-Ordner des Projekts.
- Darunter folgen drei Tabs: **Abfragen**, **Board** und **Läufe**. Die Ansicht öffnet mit **Abfragen**.
- **Abfragen** hat eine Suche, die Filter für das Projekt, den Rhythmus und den Status und die Tabelle der Abfrage-Notizen. Wähle Notizen mit den Checkboxen und dann **Gewählte ausführen**. Ein Klick auf eine Zeile zeigt die Notiz rechts: das letzte Ergebnis als Diagramm oder als Tabelle, die Abfrage mit SQL-Farben (zuerst eingeklappt), die letzten Zeilen des Lauf-Protokolls und den Fehler eines fehlgeschlagenen Laufs. Das Feld **Projekt** verschiebt die Notiz nach einer Bestätigung in den Abfrage-Ordner eines anderen Projekts. Die Ansicht schreibt die neue Datei und löscht die alte Datei. Sie lehnt das Verschieben ab, wenn das andere Projekt eine Datei mit demselben Namen hat.
- **Board** zeigt das Diagramm jeder angehefteten Abfrage-Notiz. Der Anheften-Button einer Notiz fügt die Notiz dem Board hinzu oder entfernt sie. Der Papierkorb-Button daneben löscht die Notiz nach einer Bestätigung. Das Board zeigt höchstens acht Diagramme. Jedes Diagramm hat seinen eigenen Typ-Schalter.
- **Läufe** zeigt die laufenden Läufe mit einem Spinner und die Zeilen der Lauf-Protokolle aller Notizen. Der neueste Lauf steht oben. Ein Klick auf eine Abfrage öffnet sie im Tab **Abfragen**.
- Das Diagramm hat vier Typen: Balken, Linie, Fläche und Ring. Die Notiz speichert ihre Anheftung im Frontmatter-Feld `pinned: true`. Der Block speichert seinen Diagrammtyp in seinem Feld `chartType`. So zeigen das Board und die Karte der Notiz auf jedem Computer dasselbe Diagramm. Die x-Achse blendet Beschriftungen aus, die nicht passen. So überlappen die Beschriftungen nie. Ein Ring zeigt höchstens acht Segmente. Die Zeilen nach der siebten Zeile kommen in das Segment „Andere“.
- **Erneut ausführen** bei einer Notiz mit Template-Tags, zum Beispiel `{{email}}`, zeigt ein Feld für jeden Tag. Jedes Feld enthält den Wert des letzten Laufs. Ändere einen Wert und wähle dann **Mit diesen Werten ausführen**. Die Notiz behält die Template-Tags. Du änderst die Notiz also nicht für einen neuen Wert.
- Die Ansicht startet jede Aktion selbst. Das Formular der App öffnet sich nur, wenn ein Start scheitert, zum Beispiel ohne Agent im Chat. Das Formular zeigt dann den Fehler und die Werte der Ansicht.
- Ein Lauf und eine Prüfung sind verborgen: Wenn der Lauf ohne Fehler endet, verschiebt Opfold die Session ins Archiv. Ein fehlgeschlagener Lauf bleibt in der Session-Liste und zeigt einen Hinweis. Die Speicher-Einstellungen stellen eine archivierte Session wieder her. Eine neue Abfrage und ein Import bleiben in der Session-Gruppe **Metabase**.
- Ein Lauf im Hintergrund nutzt den Agenten des Chats. Wähle vor dem ersten Lauf einen Agenten im Chat.
- **Löschen** fragt nach einer Bestätigung. Dann löscht die App die Notiz-Datei. Du kannst das in Opfold nicht rückgängig machen.
- Die Ansicht zeichnet die Diagramme mit [Chart.js](https://www.chartjs.org) 4.6.3 (MIT-Lizenz). Die Ansicht enthält die Bibliothek, weil eine Plugin-Ansicht keine Datei laden kann.
- Die Ansicht nutzt den Hintergrund und die Farben von Opfold. Sie folgt einem Wechsel des Designs ohne Neuladen.

## Aktionen

| Aktion | Eingaben | Was der Agent tut |
| --- | --- | --- |
| Metabase fragen | Projekt, Frage | Beantwortet die Frage aus den Daten. Zeigt die Abfrage und das Ergebnis. Fragt dann, ob er die Abfrage als Notiz speichert. |
| Neue Metabase-Abfrage | Projekt, Titel, Anfrage | Erstellt die Abfrage-Notiz. Schreibt die Abfrage, führt sie aus und schreibt das Ergebnis in die Notiz. |
| Gespeicherte Metabase-Abfragen ausführen | Eine oder mehrere Abfrage-Notizen und optionale Werte | Führt jede Abfrage aus, vergleicht das Ergebnis mit dem letzten Ergebnis und aktualisiert die Notiz. Die Werte ersetzen `params` für diesen Lauf, zum Beispiel `email=anna@example.com`. Der Lauf schreibt die benutzten Werte in `params`. |
| Metabase-Frage importieren | Projekt, Adresse oder ID, Titel | Erstellt eine Abfrage-Notiz für eine gespeicherte Frage und führt die Frage einmal aus. |
| Abfrage-Notizen prüfen | Projekt | Führt jede Abfrage-Notiz des Projekts mit einer Zeile aus. Schreibt einen Bericht mit jeder fehlgeschlagenen Abfrage. |

Fragen öffnet eine Chat-Session mit dem Prompt. Die anderen Aktionen laufen in einer Session im Hintergrund.

## Regeln des Agenten

Jeder Prompt gibt dem Agenten diese Regeln:

- Benutze nur die Lese-Tools des MCP-Servers. Rufe nie ein Tool auf, das schreibt.
- Sende nur `SELECT`-Anweisungen und `WITH … SELECT`-Anweisungen.
- Setze jeden Wert in einen Template-Tag des SQL, zum Beispiel `{{from_date}}`. Schreibe nie einen Wert in den SQL-Text.
- Lies zuerst das Glossar von Metabase. Ein Glossarbegriff gilt vor der Lesart des Agenten.
- Folge der Einstellung **Personenbezogene Daten**. Der Standard ist **Nie**: Der Agent schreibt nur aggregierte Ergebnisse in den Vault und keine Zeile mit personenbezogenen Daten.

Ein Prompt kann diese Regeln nicht erzwingen. Benutze ein Metabase-Konto nur mit Lesezugriff und begrenze seine Datenrechte in Metabase. Verbiete für eine geplante Session auch die schreibenden Tools in den Einstellungen deiner Agent-CLI.

## Die Abfrage-Notiz

Jede wiederkehrende Abfrage ist eine Notiz im Abfrage-Ordner eines Projekts. Der Standardordner ist `queries` im Projektordner.

| Teil | Inhalt |
| --- | --- |
| Frontmatter | `tags: [metabase-query]`, `project`, `cadence`, `lastRun`, `lastStatus`, `lastRows` und optional `pinned` |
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
chartType: line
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
| `chartType` | Optional. Der Diagrammtyp der Karte: `bar`, `line`, `area` oder `doughnut`. Ohne das Feld bekommt ein Ergebnis mit Datumswerten ein Liniendiagramm und jedes andere Ergebnis ein Balkendiagramm. |

Ein Block der Art `card` hat keinen Abfrageteil.

## Die Karte

Die Notiz zeigt den Block als Karte mit dem Titel, der Art, der Datenbank und den Parametern. Darunter zeigt die Karte das Diagramm der ersten Tabelle mit Zahlen nach dem Block, mit dem Typ aus dem Feld `chartType`. Eine Tabelle ohne Zahlen, zum Beispiel die Tabelle in `## Definitions`, zählt nicht. Die Suche endet am nächsten `metabase-query`-Block. So zeigt jeder Block einer Notiz seine eigene Tabelle. Dann zeigt die Karte die Abfrage mit SQL-Farben. Eine Karte in einer Chat-Antwort hat keine Notiz und zeigt daher kein Diagramm.

| Button | Ergebnis |
| --- | --- |
| Erneut ausführen | Öffnet das Formular von **Gespeicherte Metabase-Abfragen ausführen** mit dieser Notiz. Du kannst die Auswahl ändern oder das Formular schließen. Die Aktion startet erst, wenn du **Starten** wählst. |
| Mit anderen Werten ausführen | Öffnet dasselbe Formular mit dem Feld **Werte**. Das Feld enthält die Werte von `params`. Ändere einen Wert für diesen Lauf. Der Button erscheint nur, wenn der Block `params` hat. |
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
| Projekt-Ordner | Der Vault-Ordner mit einem Ordner je Projekt, zum Beispiel `02 Projekte`. Ist er leer, liest die Ansicht jeden Projekt-Ordner der Vault-Starter, den der Vault hat. |
| Abfrage-Ordner | Der Vault-Ordner für die Abfrage-Notizen. `{{projectRoot}}` ist der Ordner des Projekts. |
| Abfrage-Skill | Ein optionaler Skill des Vaults mit deinen eigenen Regeln für Abfragen. Der Agent benutzt ihn, wenn der Vault ihn hat. |
| Zeilen in einer Notiz | Die höchste Anzahl an Ergebniszeilen, die eine Abfrage-Notiz behält. |
| Personenbezogene Daten | Wo der Agent Zeilen mit personenbezogenen Daten zeigen darf, zum Beispiel einen Namen oder eine E-Mail-Adresse. **Nie** (Standard): nur aggregierte Ergebnisse. **Nur im Chat**: Der Chat zeigt die Zeilen, der Vault bekommt nur aggregierte Ergebnisse. **Auch in den Notizen**: Die Notizen und `params` dürfen personenbezogene Daten enthalten. Wähle es nur für einen privaten Vault. |
| Agent einer Aufgabe im Hintergrund | Der Agent, das Modell und der Denkaufwand jeder Aktion im Hintergrund: eine neue Abfrage, ein Lauf, ein Import und eine Prüfung. Die Auswahl ist dieselbe wie im Chat. Ohne Agent nutzt die Aufgabe den Agenten des Chats. Eine App ohne diese Einstellung nutzt immer den Agenten des Chats. |
