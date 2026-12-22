# Card Party Hub

Web App / PWA **mobile-first** de juegos clásicos de cartas para previas y reuniones con amigos directo desde el navegador, sin instalar nada.

## Juegos

- **King's Cup (La Copa del Rey):** disponible (MVP completo con reglas A–K en español, contador de los 4 Reyes, Maestro de Preguntas, notas de reglas activas e historial).
- **Ride the Bus:** próximamente (estructura modular lista).
- **Pyramid:** próximamente (estructura modular lista).

## Stack

- **Vite + React + TypeScript** (modo estricto)
- **Tailwind CSS** (modo oscuro de alto contraste + modo claro con cambio en vivo)
- **lucide-react** y **qrcode.react** (compartir partida por código QR)
- **PWA** (`manifest.json` en modo `standalone` y service worker)

## Desarrollo local

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — servidor de desarrollo (expuesto en red local para probar desde el celular)
- `npm run build` — verificación estricta de TypeScript y build de producción
- `npm run preview` — vista previa local del build
- `npm run typecheck` — chequeo de tipos
- `npm run test` — pruebas unitarias del motor y reglas
