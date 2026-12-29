# Kilemannens apper v1.17.0
Samleside for appene mine: https://kilemann.github.io/

Hvert kort viser appens versjon. Den hentes fra `package.json` i hver app, så tallet er det som faktisk ligger ute.

## Legge til en app
Kopier en blokk i `APPS` i `index.html`. Appen må ha `package.json` med `version` for at versjonen skal vises. Ligger `package.json` et annet sted enn `url`, sett `pkg` til mappa den ligger i.

## Tester
```
npm test
```
Krever Node 22 eller nyere. Ingen avhengigheter. Ved ny versjon: sett `version` i `package.json`, og oppdater kommentaren og bunnteksten i `index.html`.

## Versjoner
- 1.17.0 – Solsystemet lagt til.
- 1.16.1 – Oppdatert tekst for ToppSanker.
- 1.16.0 – ToppSanker lagt til.
- 1.15.0 – Lommespiller (nettapp, repo Runlikehell.io) er byttet ut med Lommespilleren (Android-app, repo Lommespilleren). Kortet går til nedlastingssida. Den gamle nettappen ligger fortsatt i sitt repo.
- 1.14.2 – Ny tekst for Media Vault.
- 1.14.1 – Rettet en test som telte apper.
- 1.14.0 – Media Vault lagt til.
- 1.13.0 – Gold Digger lagt til.
- 1.12.0 – Fiskelykke lagt til.
- 1.11.0 – Utgifter lagt til.
- 1.10.1 – Ny tekst for Fridagsjakt.
- 1.10.0 – Fridagsjakt lagt til.
- 1.9.4 – Ny tekst for Kronekikk (fond og Sport Outlet).
- 1.9.3 – Lommespiller-kortet går rett til spilleren, så den kan installeres som app derfra. Versjonen hentes fortsatt fra appens rotmappe (nytt valgfritt felt `pkg`).
- 1.9.2 – Ny tekst for Stedsnuser (globus og pin).
- 1.9.1 – Globetrotter har fått nytt navn: Stedsnuser.
- 1.9.0 – Globetrotter lagt til.
- 1.8.0 – Snuttefanger lagt til.
- 1.7.1 – Prutt-O-Teket: korttekst oppdatert til 47 opptak.
- 1.7.0 – Middags panikk™ lagt til.
- 1.6.0 – Vinyl Vault lagt til.
- 1.5.2 – Rettet lenken til Prutt-O-Teket (stor P i adressen).
- 1.5.1 – Prutt-O-Teket har fått ekte lyder.
- 1.5.0 – Prutt-O-Teket lagt til.
- 1.4.0 – Solblikk lagt til.
- 1.3.0 – Versjon vises i hvert kort, hentet automatisk. Automatiske tester.
- 1.2.1 – Nytt brukernavn kilemann, relative lenker.
- 1.2.0 – Kronekikk lagt til.
- 1.1.2 – Løpespiller omdøpt til Lommespiller.
- 1.1.1 – Løpespiller viser til nedlastingssiden.
- 1.1.0 – Løpespiller lagt til.
- 1.0.0 – Første versjon.
