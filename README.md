# DailyHub

One app for notes, money, health, documents and reminders, with Nila as the voice helper. Plain HTML, CSS and JavaScript, no build step.

- Data stays in the browser on your phone. Nothing is sent to this repository.
- Vault and Passwords are encrypted (AES-GCM) with their own PIN.
- Weather uses Open-Meteo, translation uses MyMemory, gold and silver use gold-api.com.
- Smart Nila is optional: it uses your own Gemini key, kept only in your browser.

| File | What it holds |
| --- | --- |
| `apps.js` | All 24 features |
| `stage.js` | The 3D scenes (three.js), one per app |
| `water.js` | Moving water and the liquid PIN drops |
| `motion.js` | Motion helpers, the menu ball |
| `nila.js` | Voice commands in Tamil and English |
| `main.js` | Home, lock, theme, alerts |
| `kit.js` | Storage, encryption, icons, forms |

Libraries: [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT), [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0), [three.js](https://github.com/mrdoob/three.js) (MIT). The walking person and his walk come from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (MIT, see `vendor/ROCKETBOX-LICENSE.md`).
