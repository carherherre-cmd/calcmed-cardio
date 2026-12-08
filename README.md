# CalcMed

Calculadoras clínicas de apoyo para cardiología, pensadas para la consulta. El sitio es estático: el cálculo ocurre por completo en el navegador, en el dispositivo de quien lo usa.

Publicación prevista: <https://carherherre-cmd.github.io/calcmed-cardio/>

**Herramienta de apoyo. No sustituye el juicio clínico.**

## Qué incluye

El inicio agrupa las calculadoras en cuatro categorías: Fármacos, Ecocardiografía, Riesgo y Otras. El índice se arma desde `js/registro.js`. Si una categoría no tiene calculadoras, muestra «Próximamente».

Hoy hay una calculadora de ejemplo, en Otras:

- **Superficie corporal (BSA)**, con Mosteller — √(talla en cm × peso en kg / 3600) — y DuBois — 0,007184 × peso^0,425 × talla^0,725. Peso válido de 1 a 350 kg, talla de 30 a 250 cm. El resultado se redondea a 2 decimales.

Las fórmulas puras viven en `lib/formulas/`. La validación de rangos y el redondeo están en `lib/validar.js` y `lib/redondeo.js`, aparte de la interfaz. Cada calculadora tiene su página en `calculadoras/<id>/` y usa la plantilla de `js/plantilla.js` (formulario con rangos, resultado con interpretación y nivel de color, referencias y, si el estado es `experimental`, la etiqueta «Experimental / sin validación externa»). En todas las páginas queda fijo el aviso: «Herramienta de apoyo. No sustituye el juicio clínico.»

## Privacidad

No hay servidor de cálculo, ni cuentas, ni cookies, ni analítica, ni fuentes o scripts de terceros. Los valores que se escriben no se guardan: viven solo en la memoria de la página y se descartan al salir o al limpiar. El service worker guarda una copia de los archivos de la aplicación para poder abrirla sin conexión; no guarda datos clínicos.

## Cómo agregar una calculadora

1. Cree las funciones puras en `lib/formulas/<id>.js` y reutilice `lib/validar.js` y `lib/redondeo.js`.
2. Añada pruebas en `test/<id>.test.js`: al menos tres casos de valor conocido por fórmula y la validación fuera de rango. Corra `node --test`.
3. Copie `calculadoras/bsa/` a `calculadoras/<id>/`. En `index.html` deje las rutas relativas (`../../`) para que el sitio funcione en `/calcmed-cardio/`.
4. En `main.js` registre la definición y pásela a `montarCalculadora`: nombre, categoría visible, estado (`establecida` o `experimental`), descripción, método, campos (`id`, `etiqueta`, `unidad`, `min`, `max`), referencias y la función `calcular`. El estado `experimental` muestra «Experimental / sin validación externa».
5. Añada una entrada en `js/registro.js`:

   ```js
   {
     id: "ejemplo",
     nombre: "Nombre visible",
     categoria: "farmacos", // farmacos | ecocardiografia | riesgo | otras
     ruta: "calculadoras/ejemplo/",
     estado: "establecida", // o "experimental"
     resumen: "Una línea para el índice.",
   }
   ```

6. Sume los archivos nuevos a `PRECACHE` en `sw.js` y aumente `CACHE_VERSION`. Hay que subir la versión en cada publicación, aunque solo cambie un texto o un estilo: así el navegador descarga la copia nueva y borra la caché anterior.

La página de una calculadora sigue esta forma:

```html
<!DOCTYPE html>
<html lang="es-MX">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>Nombre — CalcMed</title>
    <link rel="icon" href="../../icons/icon-192.png" type="image/png">
    <link rel="apple-touch-icon" href="../../icons/icon-192.png">
    <link rel="manifest" href="../../manifest.webmanifest">
    <link rel="stylesheet" href="../../css/app.css">
  </head>
  <body>
    <header class="encabezado">
      <div class="contenedor encabezado-interno">
        <a class="marca" href="../../index.html">
          <span class="marca-sigla" aria-hidden="true">CM</span>
          <span>
            <span class="marca-nombre">CalcMed</span>
            <span class="marca-detalle">Cardiología</span>
          </span>
        </a>
      </div>
    </header>
    <p class="aviso-fijo" role="note">Herramienta de apoyo. No sustituye el juicio clínico.</p>
    <main id="contenido" class="contenedor pagina">
      <p class="regreso"><a href="../../index.html">← Índice</a></p>
      <article id="calculadora"></article>
    </main>
    <footer class="pie">
      <p class="privacidad">Privacidad: el cálculo se realiza en este dispositivo. No se guardan los valores ingresados, no se envían a ningún servidor y no se usan cookies, analítica ni fuentes o scripts de terceros.</p>
    </footer>
    <script type="module" src="main.js"></script>
  </body>
</html>
```

`calcular` recibe un objeto con los `id` de los campos y devuelve uno o varios resultados:

```js
{ titulo, valor, unidad, nivel, interpretacion }
```

`nivel` puede ser `normal`, `atencion`, `alerta` o `info`. La plantilla pinta el color y una etiqueta de texto; el color no es el único medio para leer el resultado.

## Cómo correr las pruebas

Hace falta Node.js 20 o posterior. No hay que instalar dependencias.

```bash
node --test
```

El mismo comando corre en cada pull request (`.github/workflows/pruebas.yml`).

## GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**.

- Branch: `main`
- Folder: `/ (root)`

Guarde los cambios. El archivo `.nojekyll` de la raíz evita que Jekyll oculte o transforme archivos. Las rutas del sitio son relativas, así que la aplicación se sirve desde la subruta `/calcmed-cardio/` sin un paso de compilación.

## Aviso

Herramienta de apoyo. No sustituye el juicio clínico. Las cifras son estimaciones a partir de las fórmulas citadas en cada calculadora; la decisión sigue siendo de quien atiende al paciente.
