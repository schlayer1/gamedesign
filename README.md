# Game Design Werkstatt (HBS App-Portal)

Interaktive 8-Stationen-Werkbank im **HBS Skyline Design-System** für die Heimbürgeschule Kahla: Lehrkräfte entwickeln Schritt für Schritt aus Fach, Lernziel, Material und gewünschtem Lernerlebnis einen didaktisch fundierten Game-Design-Startprompt (inkl. ICAP-Modell, Material-Schutzmarken, Asset-Plan & JSON-Export/Import).

## Features
- **100 % lokal im Browser** (kein API-Key, keine Datenübertragung, DSGVO-konform)
- **8 interaktive Werkstatt-Stationen** mit Kamerafahrt über das eigene HBS Pixel-Art-Atelier
- **Intelligente Rückfrage-Priorisierung** (max. 3 gezielte Rückfragen + Material-Stoppbedingung)
- **ICAP-Didaktik & Prompt-Injection-Schutz** für eingefügte Arbeitsblätter (`--- MATERIAL ANFANG/ENDE ---`)
- **Export & Sicherung:** Kopieren, `.txt`-Download, `.json`-Antworten sichern/laden, automatische Zwischenspeicherung im Browser
- **Responsive (HBS Standard):** Optimiert für iMac, MacBook/Smartboard, iPad und iPhone

## Entwicklung
```bash
npm install
npm run dev
npm test
npm run build
```

*Adaptiert nach der Vorlage „Game Design Werkstatt“ (Joana Baumgarten-Pfab / RefNetz Digitale Bildung) für das App-Portal der Heimbürgeschule Kahla.*
