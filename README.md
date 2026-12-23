# Card Party Hub · Previas con Amigos

Web App / PWA **100% gratis y sin instalar nada** pensada para jugar juegos clásicos de cartas en previas y reuniones con amigos directo desde el navegador de cualquier celular, tablet o computadora.

**Demo en vivo (GitHub Pages):** https://sushitrashr.github.io/Previas-con-amigos/

---

## ¿Qué es esto?

**Card Party Hub** reemplaza la baraja física cuando se juntan amigos y nadie trajo cartas. Funciona como un **Hub modular** construido sobre un mismo motor de baraja francesa de **52 cartas** (mezcla Fisher-Yates sin sesgo) y un sistema compartido de jugadores/turnos.

### Características principales
- **Sin descargas (PWA):** se abre con un link o escaneando el **código QR integrado** y puede instalarse en la pantalla de inicio en modo `standalone`.
- **Diseño responsive para cualquier pantalla:** en celular prioriza botones grandes en el tercio inferior para jugar con una sola mano; en tablet y escritorio expande a tableros en varias columnas.
- **Estilo Verde Casino:** modo blanco por defecto de alta legibilidad con cambio rápido a modo oscuro desde cualquier pantalla.
- **Anti-accidentes táctiles:** bloquea zoom accidental, selección involuntaria de texto y recargas al deslizar mientras pasa el celular por la mesa.
- **Jugadores compartidos:** agrega los nombres una sola vez (o juega en modo mesa libre) y llévalos a los 3 juegos con persistencia local.

---

## Juegos incluidos

### 1. King's Cup (La Copa del Rey)
- Baraja completa de 52 cartas con animación **3D flip** y las **13 reglas clásicas (A–K)** en español.
- Contador visual de los **4 Reyes**: los 3 primeros llenan la copa del centro y el **4º Rey** dispara la alerta especial para tomarla completa.
- Seguimiento de **Maestro de Preguntas (Q)**, anotador de **reglas personalizadas (J)** e historial completo de cartas salidas.

### 2. Ride the Bus (Súbete al Bus)
- **Fase 1 (Las 4 Preguntas):** cada jugador intenta acertar **Rojo/Negro**, **Mayor/Menor** (As = 14, empate pierde), **Dentro/Fuera** y **Palo exacto**, con tabla de resultados por jugador.
- **Fase 2 (¡El Bus!):** quien acumuló más tragos debe superar **5 paradas seguidas** adivinando Mayor o Menor. Si falla, toma tantos tragos como paradas avanzó y vuelve a la parada 1 (con rebaraje automático si se termina la baraja).

### 3. Pyramid (La Pirámide)
- Pirámide interactiva de **15 cartas en 5 niveles** (de `x1 trago` en la base hasta `x5 tragos / Fondo` en la cima), desbloqueada fila por fila de abajo hacia arriba.
- **Manos secretas privadas:** si agregan jugadores, el motor reparte cartas ocultas a cada uno (sin repetir ninguna de la pirámide) con pantalla de privacidad para espiar sin que nadie mire.
- **Verificador de faroles (¿Verdad o Mentira?):** cuando alguien duda de una jugada, comprueba al instante si el jugador realmente tenía ese número; quien pierda la apuesta toma el **doble**.

### 4. Pass the Pigs (Modo Previa)
- Clásico de **tienta tu suerte** con **2 chanchitos SVG animados** y probabilidades reales del juego físico.
- Meta seleccionable antes de empezar (**50 pts** previa rápida o **100 pts** clásica) + guía visual ilustrada de todas las poses (*Sider*, *Patas arriba*, *Parado*, *De hocico*, *De oreja*, *Dobles*, *Pig Out*, *Oinker* y *Montaditos*).
- Cada tirada buena suma puntos en juego y reparte tragos; si te ambicionas y cae **Pig Out** pierdes el turno y tomas, o si chocan en **Oinker** vuelves a 0 puntos y tomas 3 tragos.

---

## Arquitectura

```text
src/
├── engine/
│   ├── deck.ts          # Tipos (Suit, Rank, Card), baraja de 52 cartas y mezcla Fisher-Yates
│   ├── players.ts       # Estado de jugadores, rotación de turnos y persistencia local
│   └── theme.ts         # Modo claro por defecto + cambio rápido a modo oscuro
├── components/
│   ├── PlayingCard.tsx      # Carta reutilizable con animación CSS 3D flip y dorso Verde Casino
│   ├── ShareQRModal.tsx     # Modal con código QR dinámico de window.location.href
│   ├── PlayersModal.tsx     # Gestor compartido de jugadores para los 3 juegos
│   └── ThemeToggleButton.tsx
├── games/
│   ├── registry.ts      # Catálogo modular de juegos
│   ├── kings-cup/       # King's Cup completo
│   ├── ride-the-bus/    # Ride the Bus completo + lógica y tests
│   ├── pyramid/         # Pyramid completo + lógica y tests
│   └── pass-the-pigs/   # Pass the Pigs completo + ilustraciones SVG y tests
└── App.tsx              # Hub responsive selector de juegos
```

## Stack tecnológico

- **Vite + React 19 + TypeScript** (modo estricto)
- **Tailwind CSS v4**
- **lucide-react** y **qrcode.react**
- **Vitest** para pruebas unitarias del motor y reglas
- **GitHub Actions + GitHub Pages** para despliegue automático en cada push a `main`

## Desarrollo local

```bash
npm install
npm run dev
```

### Scripts disponibles
- `npm run dev` — servidor de desarrollo (expuesto en red local para probar desde el celular)
- `npm run typecheck` — verificación estricta de TypeScript
- `npm run test` — pruebas unitarias del motor y de los 3 juegos
- `npm run build` — build de producción en `dist/`
- `npm run preview` — vista previa local del build de producción
