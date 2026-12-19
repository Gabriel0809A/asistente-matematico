# Asistente Matemático

Aplicación móvil desarrollada con **React Native**, **Expo** y **TypeScript** para escribir ecuaciones y expresiones matemáticas en notación LaTeX, evaluarlas en tiempo real y mostrar la solución paso a paso en español.

---

## Resumen para reclutadores

- **¿Qué problema resuelve?** Facilita la resolución y comprensión de operaciones aritméticas y ecuaciones algebraicas (lineales y cuadráticas) desde el celular, mediante un teclado matemático propio, renderizado visual en LaTeX y desglose de pasos en español.
- **Stack principal:** React Native (`0.74.5`), Expo (`~51.0.28`), TypeScript (`^5.1.3`), React Navigation (`v6`), KaTeX (`react-native-webview`), `mathjs`, `mathsteps`, `AsyncStorage` y `expo-file-system`.
- **Mi rol en el proyecto:** Desarrollo completo de la aplicación móvil (interfaz, teclado matemático personalizado, gestión de cursor en LaTeX, motor de resolución paso a paso, navegación y arquitectura de módulos).
- **Estado actual:** **Proyecto activo y funcional** en su flujo principal de calculadora y resolución paso a paso. *(Nota: este repositorio es 100% client-side; no cuenta con backend ni base de datos SQL, sino con persistencia local mediante `AsyncStorage` y sistema de archivos del dispositivo).*

> **Nota sobre el módulo de IA local:** El repositorio incluye una integración experimental con `llama.rn` (`DeepSeek-R1-Distill-Qwen-1.5B-GGUF`) para generar explicaciones en lenguaje natural offline. Actualmente se encuentra en etapa experimental / pendiente de estabilización, por lo que no se destaca como funcionalidad principal terminada.

---

## Capturas de pantalla

| Pantalla principal | Ecuación ingresada | Solución paso a paso |
| :---: | :---: | :---: |
| ![Pantalla principal](./screenshots/pantalla_principal.jpeg) | ![Pantalla con ecuación](./screenshots/pantalla_con_ecuacion.jpeg) | ![Solución de ecuación](./screenshots/Solucion_ecuacion.jpeg) |

---

## Funcionalidades implementadas

- **Teclado matemático personalizado (`MathKeyboard`):** Permite insertar números, operadores, variables, fracciones, raíces cuadradas y n-ésimas, exponentes y valor absoluto, además de navegación por cursor y borrado inteligente de bloques LaTeX.
- **Renderizado LaTeX en tiempo real (`MathDisplay`):** Muestra la expresión formateada con KaTeX e incluye un cursor visual parpadeante.
- **Evaluación con *debounce* (`CalculatorScreen`):** Procesa automáticamente la expresión tras 1 segundo de inactividad, validando expresiones incompletas antes de calcular.
- **Motor de resolución híbrido (`mathSolver.ts`):**
  - Limpia y traduce sintaxis LaTeX a expresiones comprensibles por `mathjs` y `mathsteps` (`cleanLatexToMath`).
  - Resuelve expresiones aritméticas y ofrece su forma fraccionaria alternativa cuando aplica.
  - Resuelve ecuaciones lineales paso a paso con `mathsteps`, traduciendo los `changeType` al español y resumiendo operaciones redundantes en ambos lados como despejes directos.
  - Incluye un solver de respaldo (`solvePolynomialFallback`) para ecuaciones lineales y cuadráticas mediante discriminante y fórmula general.
- **Navegación por pantallas (`@react-navigation/native-stack`):** Flujo claro entre `Calculator`, `Steps`, `Explanation` *(experimental)* y `AIDownload` *(modal de gestión de descarga)*.
- **Persistencia local:** Uso de `@react-native-async-storage/async-storage` y `expo-file-system` para recordar el estado de descarga pausada (`MODEL_DOWNLOAD_RESUME_DATA`) y la preferencia de omitir la descarga (`IA_DOWNLOAD_SKIPPED`).

---

## Arquitectura del proyecto

### Estructura de carpetas

```text
asistente-matematico/
├── App.tsx                          # Punto de entrada y configuración de React Navigation
├── app.json                         # Configuración de Expo
├── package.json                     # Dependencias y scripts
├── tsconfig.json                    # Configuración de TypeScript
├── screenshots/                     # Capturas de la aplicación
└── src/
    ├── components/
    │   ├── MathDisplay.tsx          # Renderizado de LaTeX con KaTeX / WebView
    │   ├── MathKeyboard.tsx         # Teclado matemático personalizado
    │   └── AIDownloadModal.tsx      # Componente auxiliar de descarga
    ├── core/
    │   ├── solver/
    │   │   └── mathSolver.ts        # Conversión LaTeX, resolución con mathjs/mathsteps y fallback polinomial
    │   └── ai/
    │       └── llamaService.ts      # Integración experimental con llama.rn (LLM local)
    ├── hooks/
    │   └── useMathInput.ts          # Estado de entrada LaTeX, cursor y borrado inteligente
    ├── navigation/
    │   └── types.ts                 # Tipado de rutas (RootStackParamList)
    ├── screens/
    │   ├── CalculatorScreen.tsx     # Pantalla principal con evaluación en tiempo real
    │   ├── StepsScreen.tsx          # Vista de pasos de la solución
    │   ├── ExplanationScreen.tsx    # Vista experimental de explicación con IA
    │   └── AIDownloadScreen.tsx     # Pantalla modal para descarga pausable/reanudable del modelo
    ├── services/
    │   └── modelDownloader.ts       # Descarga, pausa, reanudación y verificación del archivo .gguf
    └── types/
        ├── math.ts
        └── mathsteps.d.ts           # Declaraciones de tipos para mathsteps
```

### Flujo de datos

1. El usuario interactúa con `MathKeyboard`, que actualiza el estado LaTeX y la posición del cursor mediante `useMathInput`.
2. `MathDisplay` renderiza la expresión en tiempo real usando KaTeX dentro de un `WebView`.
3. `CalculatorScreen` ejecuta `cleanLatexToMath()` y, tras un *debounce* de 1 segundo, llama a `solveEquation()`.
4. `mathSolver.ts` procesa la expresión con `mathsteps` (ecuaciones/simplificación), `mathjs` (evaluación aritmética) o `solvePolynomialFallback()` (ecuaciones de grado ≤ 2).
5. El usuario navega a `StepsScreen` para revisar el paso a paso traducido al español.
6. *(Experimental)* Desde `StepsScreen` se puede abrir `ExplanationScreen`, que intenta invocar `llamaService.ts` sobre el modelo `.gguf` almacenado localmente mediante `modelDownloader.ts`.

### Diagrama de arquitectura

> Puedes reemplazar o complementar este diagrama añadiendo una imagen exportada en `./docs/diagrama-arquitectura.png`.

```mermaid
flowchart TD
    U[Usuario] --> K[MathKeyboard]
    K --> H[useMathInput hook]
    H --> D[MathDisplay / KaTeX]
    H --> CS[CalculatorScreen]
    CS -->|"cleanLatexToMath + debounce"| MS[mathSolver.ts]
    MS --> M1[mathsteps]
    MS --> M2[mathjs]
    MS --> M3[solvePolynomialFallback]
    CS -->|"Resultado y pasos"| SS[StepsScreen]
    SS -.->|"Experimental"| ES[ExplanationScreen]
    ES -.-> AI[llamaService.ts / llama.rn]
    CS --> AD[AIDownloadScreen]
    AD --> MD[modelDownloader.ts]
    MD --> FS[(FileSystem / AsyncStorage)]
    AI -.-> FS
```

### Persistencia local (claves y rutas)

La aplicación no utiliza una base de datos relacional ni servidor externo. El almacenamiento en el dispositivo se compone de:

| Mecanismo | Clave / Ruta | Propósito |
| :--- | :--- | :--- |
| `AsyncStorage` | `IA_DOWNLOAD_SKIPPED` | Recuerda si el usuario eligió continuar en modo básico sin descargar el modelo local. |
| `AsyncStorage` | `MODEL_DOWNLOAD_RESUME_DATA` | Guarda el estado serializado de `DownloadResumable` para reanudar descargas pausadas. |
| `expo-file-system` | `${documentDirectory}models/deepseek-r1-1.5b-q4.gguf` | Archivo local del modelo cuantizado usado por el módulo experimental de IA. |

---

## Configuración local

### Requisitos previos

- **Node.js** (LTS recomendado) y **npm**
- **Android Studio / emulador Android** o **Xcode / simulador iOS** (necesario para módulos nativos como `llama.rn` mediante `expo-dev-client`)

### Pasos de instalación

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd asistente-matematico
   npm install
   ```

2. Variables de entorno:

   Este proyecto **no requiere archivo `.env` ni claves API** para ejecutarse. Si en el futuro se agrega una API externa o configuración de entorno, se recomienda definirla con el prefijo estándar de Expo:

   ```env
   # Ejemplo opcional (no requerido actualmente)
   EXPO_PUBLIC_API_URL=https://tu-api-ejemplo.com
   ```

3. Ejecuta la aplicación:

   ```bash
   # Iniciar servidor de desarrollo de Expo
   npm start

   # Compilar y ejecutar en Android (recomendado por el uso de módulos nativos)
   npm run android

   # Compilar y ejecutar en iOS
   npm run ios
   ```

---

## Licencia

Proyecto privado / de portafolio (`"private": true` en `package.json`).
