# PULSO — la letra es el mapa

Juego musical de plataformas que corre **100% en el navegador**: la bola avanza sola, las letras de la canción son las plataformas y cada salto enciende la letra. Sin descargas ni dependencias; el build solo copia los archivos estáticos a `public/` para Vercel.

- **Una canción original predeterminada** sintetizada en vivo con Web Audio; el menú conserva solo esa canción, modo Infinito y «Tu canción»
- **Modo Infinito** y **Tu canción**: importa audio + letra `.lrc` o texto; sincronía automática y canciones guardadas en el menú (solo en este navegador)
- **4 dificultades**: Extremo sube velocidad, huecos y obstáculos, y deja 1 vida; récords locales y ajustes de sonido/calidad/bola
- Columnas de estática, **láseres pulsantes**, espíritus móviles y letras-plataforma que se quiebran; los obstáculos dañan y quitan vidas
- Potenciadores de **escudo, imán de notas, recarga y rebobinado manual de 3 segundos**, además de anillos, relojes y saltos al pulso
- **Rutas violetas opcionales:** salta a plataformas elevadas, recoge una cadena de tres notas y gana escudo y resonancia
- Corrientes cian/naranjas cambian brevemente la física del salto y se anuncian antes de entrar
- Palabras señuelo con tipografía de la letra: al pisarlas rompen la racha y la plataforma se hunde
- Hitboxes calculadas con los límites reales de cada glifo para que letras japonesas y otros alfabetos queden alineados
- **Resonancia:** aterrizajes perfectos y casi-choques cargan el medidor; al llenarlo, el dash obtiene una fase más larga
- Paisaje de neón con horizonte de torres, motas flotantes, ecualizador reactivo y color que respira según energía y coro
- El karaoke sigue las marcas `.LRC` y el reloj del audio; letras sin tiempos usan una estimación aproximada por palabras, sílabas, pausas y transitorios de energía del audio (sin separación de voz)
- Render optimizado por rango visible, con snapshots compactos para el rebobinado
- Funciona en **móvil y escritorio** (táctil + teclado)

## Cómo jugar

| Acción | Tecla / Toque |
|---|---|
| Saltar | `Espacio` / `↑` / toca la pantalla |
| Eco (2º salto en el aire) | `Espacio` otra vez |
| Dash de fase (atraviesa obstáculos; con resonancia dura más) | `Shift` / `X` |
| Rebobinar 3 segundos (tras recoger el potenciador) | `R` / botón `REV 3s` |
| Caída rápida | `↓` / `S` (mantener) |
| Onda (deshace estática cercana) | `C` |
| Golpe vertical (en el aire) | `Z` |
| Pausa / Silencio / Pantalla completa | `Esc` / `M` / `F` |

Aterriza sobre el borde superior de las letras para encenderlas y cantar. El karaoke avanza con el reloj del audio, no solo cuando tocas las plataformas. Aterriza en el pulso o esquiva un obstáculo por poco para cargar resonancia; al 100%, `Shift`/`X` activa un dash de fase más largo. Cada tercer aterrizaje perfecto también recarga dash, onda y golpe. El potenciador violeta añade una carga de rebobinado que activas con `R` (o el botón táctil) y restaura el estado de hace 3 segundos. Chocar con un obstáculo consume una vida. Recoge el reloj `0.90×` para ralentizar la canción 4,5 s. Tienes 3 vidas.

## Desplegar en Vercel

Este repo sirve un **sitio estático**. `npm run build` copia `index.html`, el favicon y el manifiesto a `public/`, la carpeta de salida configurada para Vercel.

### Opción A — Importar el repo (recomendada)

1. Sube este repo a GitHub.
2. Entra a [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → elige `music`.
3. Framework Preset: **Other** · Build Command: `npm run build` · Output Directory: `public`.
4. **Deploy**. Estas opciones también están declaradas en `vercel.json`. Tu URL será `https://music-xxx.vercel.app`.

### Opción B — CLI

```bash
npm i -g vercel
vercel --prod
```

### Opción C — Arrastrar y soltar

En [vercel.com](https://vercel.com) → **Add New → Project** → arrastra la carpeta del repo.

> `vercel.json` ya incluye cabeceras de seguridad y caché: `index.html` sin caché agresiva (para ver cambios al instante) y assets con caché de 1 día.

## Desarrollo local

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

O `npm run dev`. No hay dependencias que instalar. Ejecuta `npm test` para las pruebas de parsing LRC, estimación automática, búsquedas espaciales y karaoke guiado por el reloj de audio.

## Estructura

```
index.html            Juego completo (HTML + CSS + JS en un solo archivo)
favicon.svg           Ícono
manifest.webmanifest  PWA (instalable)
vercel.json           Build y salida `public/` configurados para Vercel
scripts/build.js      Copia los assets a la carpeta de salida
package.json          Scripts local y de build para Vercel
```

## Añadir una canción

En `index.html`, busca `const SONGS=[...]` y copia un bloque: `bpm`, `style`, `sections` con `name`, `bars`, `layers`, `prog` y `lines` (`[compás, 'verso']`). Cada verso es una plataforma. Ver `STYLES` para los patrones de 16 pasos.

La sincronía es automática y no editable durante la partida: se usan los tiempos y `[offset:...]` de los archivos LRC; si pegas letra sin marcas, el juego estima el reparto de versos a lo largo del audio. Las canciones importadas se guardan localmente en IndexedDB de ese navegador y aparecen en el menú; el audio no se sube a ningún servidor. Usa `×` junto a una canción guardada para quitarla.

## Licencia

Uso libre para aprender y compartir. La canción predeterminada es original y generada por código.
