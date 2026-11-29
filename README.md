# PULSO — la letra es el mapa

Juego musical de plataformas que corre **100% en el navegador**: la bola avanza sola, las letras de la canción son las plataformas y cada salto enciende la letra. Sin descargas ni dependencias; el build solo copia los archivos estáticos a `public/` para Vercel.

- **Una canción original predeterminada** sintetizada en vivo con Web Audio; el menú conserva solo esa canción, modo Infinito y «Tu canción»
- **Modo Infinito** y **Tu canción**: importa audio + letra `.lrc` o texto; sincronía automática y canciones guardadas en el menú (solo en este navegador)
- **4 dificultades**: Extremo sube velocidad, huecos y obstáculos, y deja 1 vida; récords locales y ajustes de sonido/calidad/bola
- Columnas de estática, **láseres pulsantes**, espíritus móviles y letras-plataforma que se quiebran; los obstáculos dañan y quitan vidas
- Potenciadores de **escudo, imán de notas, recarga y rebobinado manual de 3 segundos**, además de anillos, relojes y saltos al pulso
- Funciona en **móvil y escritorio** (táctil + teclado)

## Cómo jugar

| Acción | Tecla / Toque |
|---|---|
| Saltar | `Espacio` / `↑` / toca la pantalla |
| Eco (2º salto en el aire) | `Espacio` otra vez |
| Dash (acelera hacia delante y atraviesa obstáculos por 0,5 s) | `Shift` / `X` |
| Rebobinar 3 segundos (tras recoger el potenciador) | `R` / botón `REV 3s` |
| Caída rápida | `↓` / `S` (mantener) |
| Onda (deshace estática cercana) | `C` |
| Golpe vertical (en el aire) | `Z` |
| Pausa / Silencio / Pantalla completa | `Esc` / `M` / `F` |

Aterriza sobre el borde superior de las letras para encenderlas y cantar. Salta y aterriza en el pulso para sumar puntos; cada tercer aterrizaje perfecto recarga impulso, onda y golpe. Busca escudos, imanes de notas, recargas y el potenciador violeta de rebobinado; este añade una carga que debes activar con `R` (o el botón táctil) y vuelve a un estado de hace 3 segundos. Chocar con un obstáculo consume una vida; el dash puede atravesarlo durante su breve impulso. Recoge el reloj `0.90×` para ralentizar la canción 4,5 s. Tienes 3 vidas.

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

O `npm run dev`. No hay dependencias que instalar.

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
