# IT-Notfall-Portal – AVDIJA IT & DIGITALSERVICE

GitHub Pages (Webseite) + Firebase (Anmeldung, Datenbank, Bilder).

## 1. Firebase (console.firebase.google.com)
1. Projekt erstellen (Spark-Tarif).
2. Authentication → Anmeldemethode: **E-Mail/Passwort** und **Anonym** aktivieren.
3. Authentication → Nutzer → deinen Admin-Nutzer anlegen, **UID kopieren**.
4. Firestore Database erstellen (Produktionsmodus, Standort z. B. europe-west3).
5. Firestore → Daten → Sammlung `admins`, Dokument-ID = deine UID, Feld `aktiv` = true.
6. Firestore → Regeln → Inhalt von `firestore.rules` einfügen → Veröffentlichen.
7. Projekteinstellungen → Web-App hinzufügen → Werte in `config.js` eintragen.
8. Authentication → Einstellungen → Autorisierte Domains → `DEINNAME.github.io` hinzufügen.

## 2. GitHub
1. Neues Repository, alle Dateien in die oberste Ebene hochladen.
2. Settings → Pages → Branch `main`, Ordner `/ (root)`.
3. Meldeseite: `https://DEINNAME.github.io/REPO/` · Dashboard: `.../dashboard.html`

## 3. Logos
Als `logo1.png`, `logo2.png`, `logo3.png` hochladen.

## 4. Test
Fall mit 2 Fotos melden → im Dashboard öffnen → Status ändern → PDF drucken ("Als PDF speichern").

## Push aufs iPhone (kostenlos)
1. App **ntfy** aus dem App Store installieren, Mitteilungen erlauben.
2. "+" → Thema exakt wie `NTFY_TOPIC` in `config.js` abonnieren (Server ntfy.sh).
3. Testfall melden. Der Themenname steht im öffentlichen Code: Wer ihn kennt, kann mitlesen und falsche Pushs senden.

## Grenzen
- Bilder liegen verkleinert in Firestore (Cloud Storage verlangt den Blaze-Tarif).
  Der Gratis-Speicher von Firestore ist ca. 1 GiB: alte Fälle regelmäßig löschen.
- Push läuft über den externen Dienst ntfy.sh ohne Zustellgarantie; übertragen werden nur Case-ID und Priorität.
- Spamschutz ist einfach. Vor öffentlicher Bewerbung Firebase App Check einrichten.
- Impressum und Datenschutzerklärung sind Pflichtthemen: Links in `config.js` eintragen.
- Der `apiKey` in config.js darf öffentlich sein; geschützt wird über die Regeln.
