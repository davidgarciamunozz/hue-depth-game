# Juego: Detecta Profundidad con Colores

Una mini experiencia web para entrenar el ojo a percibir profundidad a través de variaciones de color. Cada ronda genera tarjetas con un mismo tono pero distintas luminosidades: las más claras representan objetos cercanos, las más oscuras objetos lejanos.

## ¿Cómo jugar?

- Pulsa **Iniciar ronda** para generar un nuevo conjunto de tarjetas.
- Lee el reto: puede pedirte el objeto más cercano o el más lejano.
- Haz clic en la tarjeta que crees que corresponde. Tras elegir, se revelan todos los valores de profundidad.
- Acierta para sumar puntos y aumentar tu racha. Fallar resta una vida; al llegar a 0 el juego se reinicia.
- Las paletas de color cambian cada ronda para entrenar diferentes gamas (frías, cálidas, neutras).
- Conforme avanzas de ronda, el contraste entre tarjetas disminuye y aparece alguna tarjeta extra para incrementar la dificultad.

## Ejecutar localmente

1. Desde la raíz del proyecto ejecuta:
   ```bash
   ./start.sh
   ```
   *(Si tu sistema no permite ejecutar scripts directamente, usa `bash start.sh`).*
2. Abre tu navegador en `http://localhost:4173` (o el puerto que indiques como primer argumento).

> El script utiliza `python -m http.server`, por lo que solo necesitas tener Python instalado. También puedes servir la carpeta con cualquier servidor estático.

## Personalización rápida

- Ajusta el número base de tarjetas modificando `BASE_CARD_COUNT` en `main.js`.
- Tunea las paletas (arreglo `palettes`) o la progresión de dificultad (`generateCards`) en `main.js`.
- Modifica los colores de fondo y acentos en `style.css`.
- Cambia la lógica de puntuación dentro de `handleCardClick` si quieres un sistema de puntos distinto.

¡Disfruta entrenando tu percepción de profundidad!
