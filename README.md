# Stormlarm

Ett flygspel i C64 stil som körs direkt i webbläsaren. Allt ritas med 16 färger i 320x200, med en egen 3D motor, rasterbars, CRT skärm och musik i SID anda.

Klockan är 03:14 och stormen sliter i däcket på Stormfågeln. Inne i Svartberget rullar maskinen Nordan mot sin öppning. När solen går upp släcker den hela norr.

## Spela

Ladda ner `index.html` och öppna den i en webbläsare. Inget behöver installeras.

## Uppdragen

1. **Larmstart.** Varva upp ett tungt plan på ett gungande fartygsdäck och kom upp ur vågorna.
2. **Fjorden.** Flyg lågt under radarn, mellan bergväggar, broar och kraftledningar.
3. **Svartberget.** Spräng minst tre av fem master så att porten öppnas.
4. **Tunneln.** Jaga Nordan på räls genom berget.
5. **Hemåt.** Landa det skadade planet på samma däck igen.

## Styrning

| Tangent | Gör |
| --- | --- |
| Pilar eller WASD | Styr |
| Mellanslag | Fire |
| P | Paus |
| M | Ljud av och på |
| C | CRT effekt av och på |
| F | Helskärm |

Spelet har även stöd för handkontroll och pekskärm.

## Koden

Källkoden ligger i `src` och är vanlig JavaScript utan bibliotek. Kör `./build.sh` så sätts filerna ihop till `index.html`.

| Fil | Innehåll |
| --- | --- |
| `10-core.js` | Palett, rastrering, teckensnitt, partiklar och logga |
| `15-3d.js` | 3D motor, modeller, landskap och himmel |
| `20-audio.js` | Synt, musik och ljudeffekter |
| `30-display.js` | CRT skärm och styrning |
| `40-game.js` | Titel, uppdragstexter, mätare och slutscener |
| `50-dack.js` | Larmstart och Hemåt |
| `51-flyg.js` | Fjorden och Svartberget |
| `52-tunnel.js` | Tunneln |
| `60-main.js` | Huvudslinga |
