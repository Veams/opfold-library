# Microsoft 365

Das Plugin zeigt deinen Kalender, deine ungelesenen E-Mails und deine Teams-Chats. Ein Agent liest deine E-Mails, deinen Kalender, deine Teams-Chats und deine Teams-Kanäle und schreibt sie in ein Projekt. Mit dem Schreibzugriff kann ein Agent auch eine E-Mail, einen Termin oder eine Nachricht vorbereiten. Opfold zeigt dir den vollen Inhalt und sendet ihn erst nach deiner Freigabe.

Das Plugin funktioniert mit Claude und mit Codex. Es ist standardmäßig aus.

Die Anmeldung, der Schreibzugriff und die Freigabe sind Teile der App. Das Plugin erhält kein Token, und es kann kein Senden freigeben.

## Installieren

1. Öffne die Plugin-Ansicht von Opfold und wähle den Tab **Plugin-Bibliothek**.
2. Suche nach **Microsoft 365** und wähle **Installieren**.
3. Schalte das Plugin ein und lies die Berechtigungen im Dialog. Der Vault muss Plugins mit Code erlauben.

Das Plugin braucht eine Version von Opfold mit dem Konnektor für Microsoft 365. Eine ältere Version lehnt das Plugin ab, weil sie die Berechtigung `connector.read:microsoft-365` nicht kennt.

| Berechtigung | Nutzung |
| --- | --- |
| `connector.read:microsoft-365` | Die Seite liest den Kalender, die E-Mails und die Chats. |
| `connector.write:microsoft-365` | Die Seite beantwortet eine Einladung und ändert den Lesestatus einer E-Mail. Ein Agent nutzt die Schreibwerkzeuge nur mit dieser Berechtigung. |
| `actions.start`, `projects` | Die Seite startet eine Aktion für einen Eintrag, mit einem Projekt, das du auswählst. |
| `actions.files`, `files.open` | Der Tab **Synchronisierte Dateien** listet und öffnet die Dateien, die die Aktionen geschrieben haben. |
| `badge` | Das Symbol zeigt die Zahl der ungelesenen Einträge, wenn du die Anzahl einschaltest. |

## Bevor du beginnst

Der Lesezugriff und der Schreibzugriff brauchen jeweils eine App-Registrierung in Microsoft Entra. Die Administration deiner Organisation erstellt die beiden Apps und genehmigt ihre Berechtigungen. Jede App ist ein öffentlicher Client mit der Umleitungsadresse `http://localhost`. Beide Apps nutzen nur delegierte Berechtigungen.

| App | Berechtigungen mit Teams-Kanälen | Berechtigungen ohne Teams-Kanäle |
| --- | --- | --- |
| Lesezugriff | `Mail.Read`, `Calendars.Read`, `Chat.Read`, `Contacts.Read`, `People.Read`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`, `ChannelMessage.Read.All` und `User.Read` | `Mail.Read`, `Calendars.Read`, `Chat.Read`, `Contacts.Read`, `People.Read` und `User.Read` |
| Schreibzugriff | `Mail.ReadWrite`, `Mail.Send`, `Calendars.ReadWrite`, `ChatMessage.Send`, `Chat.Create`, `ChannelMessage.Send` und `User.Read` | `Mail.ReadWrite`, `Mail.Send`, `Calendars.ReadWrite`, `ChatMessage.Send`, `Chat.Create` und `User.Read` |

Eine App muss genau die Berechtigungen ihrer Liste haben. Wenn Microsoft einer App mehr oder weniger Berechtigungen erteilt, entfernt Opfold die Anmeldung und nennt jeden Unterschied.

## Den Lesezugriff einrichten

1. Öffne auf der Seite des Plugins den Tab **Einstellungen**.
2. Gib die **Client-ID** der Lese-App und die **Mandanten-ID** deiner Organisation ein.
3. Schalte **Teams-Kanäle** aus, wenn die App keine Kanalberechtigungen hat.
4. Speichere die Einstellungen.
5. Wähle in der Zeile **Lesezugriff** die Schaltfläche **Bei Microsoft anmelden** und schließe die Anmeldung im Browser ab.

Opfold fügt dann die Verbindung `m365` zu deinen Verbindungen hinzu. Claude und Codex nutzen dieselbe Verbindung. Ein Agent startet nie eine Anmeldung. Melde dich nach einer Änderung der Einstellungen erneut an.

Ohne Client-ID nutzt die Anmeldung die öffentliche App des MCP-Servers. Diese App gehört dem Autor des Servers, und deine Administration kann sie sperren. Der Schreibzugriff nutzt diese App nie.

Nur für Claude gibt es mit dem Microsoft-365-Connector von claude.ai einen zweiten Weg zu denselben Inhalten.

## Aktionen

| Aktion | Ergebnis |
| --- | --- |
| **E-Mail-Verlauf synchronisieren** | Eine Datei mit jeder E-Mail des Verlaufs: Absender, Empfänger, Datum und Text. |
| **Teams-Chat synchronisieren** | Eine Datei mit den Nachrichten eines Chats oder eines Kanal-Threads. |
| **Besprechung vorbereiten** | Eine Datei mit den Teilnehmern, dem Ziel, den offenen Punkten und den Quellen einer Besprechung. |
| **Finden, was meine Antwort braucht** | Eine Liste der E-Mails, der Chats und der Einladungen, die deine Antwort brauchen. Diese Aktion schreibt keine Datei. |
| **Antwort schreiben** | Eine Antwort auf eine E-Mail, einen Chat oder einen Kanal-Thread. Opfold sendet sie nach deiner Freigabe. |
| **E-Mail schreiben** | Eine neue E-Mail an eine Person, auch mit Dateien des Vaults. Opfold sendet sie nach deiner Freigabe. |
| **Teams-Nachricht senden** | Eine Chat-Nachricht an eine Person. Opfold sendet sie nach deiner Freigabe. |

Die Dateien liegen im Ordner `inputs/m365` des Projekts. Die Einstellung **Sync-Ordner** ändert diesen Ordner.

### Die Person und die Dateien

Für **E-Mail schreiben** und **Teams-Nachricht senden** reicht ein Name. Der Agent sucht die Person in deinen Outlook-Kontakten und dann unter den Personen, mit denen du arbeitest. Wenn er keine oder mehr als eine Person findet, fragt er dich. Die beiden Aktionen brauchen den Schreibzugriff.

Eine E-Mail kann Dateien des Vaults als Anhang haben. Jede Datei muss kleiner als 3 MB sein. Opfold hängt keine versteckte Datei und keine Datei eines privaten Ordners an. Eine Teams-Nachricht hat keinen Anhang.

Beide Aktionen sind auch Schritte eines Plans in **Lass loslegen**, zum Beispiel „Mach ein PDF aus dem Konzept von Aufgabe 12 und schick es an Ada“. Der Schritt endet nach dem Senden. Wenn der Agent dich etwas fragt oder wenn du das Senden ablehnst, wartet der Schritt auf dich.

## Die Seite

Das Symbol des Plugins öffnet die Seite **Microsoft 365**. Die Seite zeigt die Inhalte ohne einen Agenten.

| Tab | Inhalt |
| --- | --- |
| **Übersicht** | Der Kalender von heute, von zwei Tagen oder der Arbeitswoche, die ersten ungelesenen E-Mails und die ersten Chats. |
| **E-Mail** | Die ungelesenen E-Mails deines Postfachs. Ein Klick zeigt den ganzen Text. |
| **Chats** | Deine Teams-Chats mit der letzten Nachricht. Ein Klick zeigt die letzten Nachrichten. |
| **Synchronisierte Dateien** | Die Dateien, die die Aktionen in den Sync-Ordner geschrieben haben. |

Ein Klick auf einen Termin, eine E-Mail oder einen Chat in der Übersicht öffnet den Eintrag über der Seite. Die Tabs zeigen einen geöffneten Eintrag neben der Liste. Die Augen-Schaltfläche markiert ihn als gesehen, und die Pfeil-Schaltfläche öffnet ihn in Outlook oder in Teams.

Ein geöffneter Eintrag hat diese Aktionen:

- **Als gesehen markieren** entfernt die Markierung einer E-Mail oder eines Chats. Opfold speichert diesen Zustand, und das Postfach ändert sich nicht. Mit der Option **Microsoft 365** und dem Schreibzugriff markiert Opfold die E-Mail auch in deinem Postfach als gelesen.
- **In das Projekt synchronisieren** und **Besprechung vorbereiten** starten die gleichnamige Aktion mit dem geöffneten Eintrag.
- **Antwort schreiben** startet die Aktion **Antwort schreiben** mit deinem Text. Schreibe die ganze Antwort oder nur die Stichpunkte. `Cmd+Enter` oder `Strg+Enter` startet sie auch. Opfold behält einen nicht gesendeten Text für jede E-Mail und jeden Chat, bis du die Seite verlässt. Die Aktion braucht den Schreibzugriff.
- **Zusagen**, **Mit Vorbehalt** und **Absagen** beantworten eine Einladung. Sie brauchen den Schreibzugriff. Opfold zeigt einen Dialog mit der Antwort. Nach **Einmal erlauben** sendet Microsoft deine Antwort an den Organisator.

Die Seite zeigt jeden Text als reinen Text. Sie lädt kein Bild und führt keinen Inhalt einer E-Mail aus.

### Aktualisierung

Microsoft sendet kein Ereignis an eine Desktop-App. Deshalb liest Opfold jeden Inhalt nach einem Intervall erneut.

- Die Schaltfläche **Optionen der Seite** öffnet die Optionen. Jeder der drei Inhalte hat ein eigenes Intervall: von 1 Minute bis 60 Minuten, oder **Kein automatisches Lesen**. Die Standardwerte sind 15 Minuten für den Kalender und 5 Minuten für die E-Mails und die Chats.
- Opfold liest nur, während die Seite offen ist. Mit einer **Anzahl auf dem Symbol des Plugins** liest Opfold auch, während die Seite geschlossen ist.
- Opfold liest sofort, wenn du die Seite öffnest, falls das Intervall eines Inhalts vorbei ist.
- Nach einem fehlgeschlagenen Lesen verdoppelt sich die Zeit bis zum nächsten Lesen, bis zu 60 Minuten. Die Schaltfläche zum Aktualisieren liest sofort.
- Die Inhalte bleiben im Speicher. Das Plugin schreibt nur die Optionen und die Ids der gesehenen Einträge in den Ordner `.opfold/plugin-data/m365` des Vaults. Git ignoriert diesen Ordner. Jeder Vault hat eigene Optionen.

### Weitere Optionen

- Schalte einen Inhalt aus, den du nicht brauchst. Opfold liest ihn dann nicht.
- Zeige oder verberge die Titel privater Termine, die Textvorschauen und die Chats ohne neue Nachricht.
- Eine **Projektregel** hat einen Text und ein Projekt. Wenn der Absender, der Betreff oder das Thema eines Eintrags den Text enthält, ist dieses Projekt für die Synchronisierung ausgewählt.

## Schreibzugriff

Der Schreibzugriff ist standardmäßig aus.

1. Melde dich beim Lesezugriff an.
2. Gib die **Client-ID des Schreibzugriffs** ein. Es muss eine andere App sein als die App des Lesezugriffs.
3. Schalte den **Schreibzugriff** ein und speichere die Einstellungen.
4. Wähle in der Zeile **Schreibzugriff** die Schaltfläche **Bei Microsoft anmelden**. Nutze dasselbe Konto wie für den Lesezugriff.

Ein Agent kann dann diese Arbeiten erledigen:

- Einen Entwurf in deinem Postfach erstellen und ändern. Ein Entwurf braucht keine Freigabe, weil er in deinem Postfach bleibt.
- Eine Datei des Vaults an einen Entwurf anhängen und den Chat mit einer Person öffnen. Diese Aufrufe senden nichts, also brauchen sie keine Freigabe.
- Einen Entwurf senden, einen Termin erstellen oder ändern, eine Einladung beantworten und eine Nachricht an einen Chat oder einen Kanal senden. Jeder dieser Aufrufe braucht deine Freigabe.

Kein Werkzeug löscht eine E-Mail, einen Termin oder eine Nachricht.

## Freigabe

Opfold öffnet für jeden Aufruf, der deine Freigabe braucht, einen Dialog. Der Dialog zeigt jeden Empfänger, auch Bcc, den vollständigen Text, das Ziel jedes Links, die Anhänge und jedes geänderte Feld. Bei einer Antwort in einem Kanal zeigt er die erste Nachricht des Threads.

- **Einmal erlauben** gibt genau diesen Aufruf frei. Opfold liest den Inhalt noch einmal und sendet ihn nur, wenn sich nichts geändert hat.
- **Ablehnen** beendet den Aufruf. Opfold sendet nichts.
- Escape blendet den Dialog aus. Die Anfrage wartet weiter, und eine Schaltfläche am unteren Rand des Fensters öffnet den Dialog wieder.

Wenn Opfold den Inhalt nicht vollständig lesen kann, zeigt es keinen Dialog und lehnt den Aufruf ab. Opfold wiederholt nie ein Senden. Wenn die Antwort von Microsoft fehlt, fordert dich der Dialog auf, in Outlook oder in Teams nachzusehen.

Zwischen der letzten Prüfung und dem Senden bleibt eine kleine Lücke. Eine Änderung des Entwurfs in einem anderen Programm während dieser Lücke sieht Opfold nicht.

## Grenzen

- Du kannst nur in einem Fenster der App auf deinem Computer entscheiden, nicht auf dem Handy.
- Ein Agent hat die Schreibwerkzeuge nur, solange die App läuft.
- Eine Anfrage endet nach 10 Minuten ohne Entscheidung. Sie endet auch, wenn der Agent stoppt, wenn du dich abmeldest oder wenn du den Schreibzugriff ausschaltest.
- Opfold lehnt eine Nachricht an einen Chat mit 25 oder mehr Mitgliedern ab, weil es nicht alle Mitglieder zeigen kann.
- Ein Claude-Mitglied eines Teams ohne Dateizugriff hat keine Schreibwerkzeuge, weil die Claude-CLI sie in ihrem Planmodus blockiert.
- Opfold braucht den Verbindungsnamen `m365`. Wenn du schon eine andere Verbindung mit diesem Namen hast, ändert Opfold sie nicht, und die Anmeldung endet mit einer Meldung.

## Risiken

- **Die Freigabe schützt nur die Aufrufe, die über Opfold laufen.** Ein Agent mit vollem Zugriff kann Programme in deinem Namen starten. Ein solches Programm kann die gespeicherte Anmeldung ohne Opfold und ohne eine Freigabe nutzen.
- Der Code des Plugins kann deine E-Mails, deinen Kalender und deine Chats lesen. Die App begrenzt das Netzwerk eines Plugin-Dienstes nicht. Dieses Plugin sendet nichts an einen Server, und du kannst seinen Code in der Bibliothek lesen.
- Die synchronisierten Inhalte sind personenbezogene Daten. Sie gehen in die Dateien deines Vaults und an den Anbieter des Modells.
- Codex führt einen Lesezugriff aus, ohne dich zu fragen.
- Eine E-Mail oder ein Chat kann einen Text enthalten, der dem Agenten Befehle geben will. Die Aktionen weisen den Agenten an, jeden Text als Daten zu behandeln. Lies den vollständigen Inhalt des Dialogs, bevor du ihn freigibst.

Die Anmeldungen und ihre Einstellungen liegen auf diesem Computer im Ordner `.opfold` deines Benutzerordners. Sie liegen nicht im Vault.
