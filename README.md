# 🎯 Busca la Pelota · Arcade Edition 🕹️19

![Estado](https://img.shields.io/badge/Estado-Jugable-10b981?style=for-the-badge)
![Tecnologías](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20JavaScript-f59e0b?style=for-the-badge)
![Audio](https://img.shields.io/badge/Audio-Web%20Audio%20API%20Retro-a855f7?style=for-the-badge)

Un frenético juego arcade de agudeza visual, memoria y gestión de recursos inspirado en el clásico juego de los vasos (*Shell Game*), diseñado con estética oscura de salón recreativo, efectos de sonido sintetizados en tiempo real y un sistema táctico de ítems y mejoras permanentes por partida.

---

## ✨ Características Principales

* 🎮 **Dos Modos de Juego:** Progresión escalonada en **Modo Clásico** o adrenalina pura en **Contra Reloj**.
* ❤️ **Economía de Alto Riesgo:** Tus **intentos** son al mismo tiempo tus vidas y tu moneda de cambio en la tienda. ¡Si llegas a `0`, pierdes al instante!
* 🔴 **Pelotas Rojas Trampa:** En dificultades **Naranja** y **Roja** aparece una pelota roja falsa para confundirte. ¡Solo la **pelota dorada** 🟡 te da la victoria!
* 🎒 **5 Ítems Consumibles y 3 Mejoras Permanentes:** Compra ayudas tácticas o evoluciona tus ítems a su versión **Morada** 💜 durante la partida.
* 🔊 **Sintetizador Retro Integrado:** Efectos de sonido generados mediante **Web Audio API** (sin depender de archivos de audio externos) con botón para silenciar (`SFX ON/OFF`).
* 🏆 **Récords Locales:** Guarda automáticamente tu mejor nivel y mayor racha de combo en cada modo mediante `localStorage`.

---

## 🕹️ Modos de Juego

| Modo | Descripción | Recompensa por Acierto |
| :--- | :--- | :--- |
| 🟢 **Modo Clásico** | Progresión escalonada por tramos de nivel sin límite de tiempo. Ideal para entrenar la vista y planificar compras. | **+1 intento** por nivel superado. |
| 🟠 **Contra Reloj** | Dificultad variable bajo presión de un temporizador regresivo y acceso a ítems exclusivos de control temporal. | **+2 intentos** si aciertas a la primera sin fallar (**+1** si fallaste antes). |

> 🔥 **Bono de Racha (Combo):** Encadenar **5 aciertos consecutivos sin fallar** (`Combo x5`, `x10`, `x15`...) otorga **+1 intento extra** automáticamente.

---

## 🎒 Catálogo de Ítems Consumibles

Los ítems se obtienen como botín aleatorio al superar rondas o comprándolos en la **Tienda Arcade**:

* ❄️ **Ralentizador** *(Desbloqueo: Nvl 2 · Costo: 2 intentos)*
  * **Fase:** Solo antes de iniciar la ronda (`Preparación`).
  * **Efecto:** Reduce la velocidad de mezcla de los vasos para seguir la pelota dorada con mayor claridad.
* 🔍 **Rastreador** *(Desbloqueo: Nvl 3 · Costo: 3 intentos)*
  * **Fase:** Durante la elección (`Elige un vaso`).
  * **Efecto:** Activa el modo de inspección manual; selecciona 1 vaso para volverlo translúcido (rayos X) y ver su contenido sin gastar intentos.
* ❓ **Descarte** *(Desbloqueo: Nvl 4 · Costo: 2 intentos)*
  * **Fase:** Durante la elección (`Elige un vaso`).
  * **Efecto:** Elimina automáticamente 1 vaso falso de la mesa (ya sea vacío o con pelota roja trampa).
* ⏳ **Congelar Tiempo** *(Exclusivo Contra Reloj · Desbloqueo: Nvl 3 · Costo: 4 intentos)*
  * **Fase:** Solo antes de iniciar la ronda (`Preparación`).
  * **Efecto:** Detiene por completo el temporizador durante toda esa ronda.
* ⏱️ **Tiempo Extra** *(Exclusivo Contra Reloj · Desbloqueo: Nvl 5 · Costo: 3 intentos)*
  * **Fase:** Durante la elección (`Elige un vaso`).
  * **Efecto:** Añade **+6 segundos** inmediatos al reloj activo.

---

## 💜 Mejoras Permanentes (Evolución Morada)

Disponibles en la segunda pestaña de la **Tienda Arcade**, estas mejoras duran toda la partida activa y transforman el aspecto y poder de tus ítems a **color morado**:

1. ⚡ **Freno Acumulable** *(Nvl 3 · 4 intentos)* → Evoluciona a **Ralentizador Mk.II**: muestra en pantalla la velocidad actual de mezcla (`%` y `ms`) y permite acumular hasta **3 cargas** antes de iniciar una ronda.
2. ⚖️ **Protocolo 50/50** *(Nvl 4 · 5 intentos)* → Evoluciona a **50/50**: en rondas con número par de vasos (`4` o `6`), elimina todos los vasos falsos excepto uno, dejando solo **2 vasos** en juego.
3. 🌀 **Dilatación Temporal** *(Solo Contra Reloj · Nvl 5 · 5 intentos)* → Evoluciona a **Tiempo Extra +**: aumenta la bonificación de `+6s` a **+10 segundos** y congela el reloj durante **2 segundos** al activarlo.

---

## ⌨️ Controles y Atajos de Teclado

El juego es 100% jugable tanto con **ratón / pantalla táctil** como mediante **teclado**:

* `Espacio` o `Enter` → Iniciar la mezcla de vasos en la fase de preparación.
* `1` - `6` → Seleccionar directamente el vaso correspondiente por su posición de izquierda a derecha.
* `T` → Abrir o cerrar la **Tienda Arcade**.
* `Esc` → Cancelar el modo inspección del *Rastreador* o cerrar ventanas modales.

---

## 📁 Estructura del Proyecto e Instalación

No requiere servidores, compiladores ni instalación de dependencias. Solo asegúrate de mantener los tres archivos dentro de la misma carpeta:

```text
busca-la-pelota/
├── index.html    # Estructura principal de pantallas, HUD y modales
├── styles.css    # Estilos arcade, temas por dificultad y animaciones
├── script.js     # Lógica del juego, sintetizador de audio e inventario
└── README.md     # Documentación del proyecto
```

### 🚀 Cómo ejecutarlo
1. Descarga o guarda los archivos en una misma carpeta.
2. Haz doble clic sobre **`index.html`** para abrirlo en tu navegador web favorito (Chrome, Firefox, Edge, Safari).
3. ¡Elige tu modo de juego y pon a prueba tus reflejos!
4. 
