# Interaktive Seiten

Das Plugin zeigt die interaktiven Seiten des Vaults, zum Beispiel ein Quiz. Die Telefon-App listet dieselben Seiten und behält von jeder Seite eine Kopie.

## Installieren

1. Öffne in Opfold die Ansicht Plugins und wähle den Tab **Plugin-Bibliothek**.
2. Suche **Interaktive Seiten** und wähle **Installieren**.
3. Das Plugin hat eine Ansicht mit Code. Schalte **Plugins mit Code in diesem Vault erlauben** ein.
4. Schalte das Plugin ein und bestätige seine Berechtigungen: `pages`, `events:pages:changed` und `files.open`.

## Seitenformat

Eine Seite ist eine HTML-Datei mit einer Markierung im `<head>`. Die Datei kann in jedem Ordner des Vaults liegen.

```html
<meta name="opfold:page" content="quiz">
<meta name="opfold:topic" content="Geografie">
<title>Europa-Quiz</title>
```

- `opfold:page` macht die Datei zu einer Seite. Der Inhalt ist die Art der Seite. Die Art ist freier Text, zum Beispiel `quiz`, `calculator` oder `checklist`.
- `opfold:topic` ist optional. Die Ansicht hat für jedes Thema einen Filter.
- `<title>` liefert den Titel. Ohne Titel gilt der Dateiname.

Die Seite enthält alle Styles, Skripte und Bilder selbst. Sie läuft in einem Frame ohne Zugriff auf die App, auf `localStorage` und auf Cookies.

## Ergebnisse

Eine Seite sendet ein Ergebnis mit diesem Aufruf an die App:

```js
parent.postMessage({ type: 'opfold:result', score: 8, total: 10 }, '*');
```

Die App schreibt das Ergebnis in `<Seite>.state.json` neben der Seite. Die Datei behält die letzten 50 Ergebnisse. Git verfolgt die Datei, daher liest jedes Gerät dieselben Ergebnisse.

## Die Ansicht

- Die Ansicht zeigt jede Seite als Kachel mit Art, Titel und Thema.
- Eine Seite mit Ergebnissen zeigt ihr bestes Ergebnis in Prozent und die Anzahl ihrer Runden. Jede andere Seite, zum Beispiel ein Rechner, zeigt das Datum ihrer letzten Änderung.
- Das Suchfeld findet eine Seite über Titel, Art oder Thema. Die Themenfilter zeigen die Seiten eines Themas.
- Die Schaltflächen rechts legen die Reihenfolge fest: letzte Änderung, Art oder Name.
- Ein Klick auf eine Kachel zeigt die Seite im Dateibereich.
- Die Ansicht lädt die Liste neu, wenn sich eine Seite oder eine Zustandsdatei ändert.

## Aktion

**Interaktive Seiten aus Notizen erstellen** legt für jede gewählte Notiz eine Seite im Ordner `pages/` eines Projekts an. Die Suche der Aktion findet die Notizen, die Wiki-Artikel und die PDF-Dateien des Vaults. Eine Agent-Session schreibt alle Seiten. Jede Seite nutzt nur ihre eigene Notiz.

## Telefon-App

- Das Menü der Telefon-App hat den Bildschirm **Interaktive Seiten**.
- Das Telefon lädt jede Seite herunter, solange die App geöffnet ist, und behält eine Kopie. Eine Seite mit Kopie öffnet sich ohne Verbindung.
- Eine Seite über 1 MB wird nur im Heimnetz heruntergeladen.
- Ein Ergebnis vom Telefon landet in derselben Statusdatei. Ohne Verbindung wartet das Ergebnis auf dem Telefon.
- Der Computer sendet eine Push-Nachricht für eine neue Seite. Die Einstellung **Interaktive Seiten** in den Benachrichtigungen schaltet sie ab.

## CLI

```
opfold pages list
echo '{"score":8,"total":10}' | opfold pages result "<Seitenpfad>"
```
