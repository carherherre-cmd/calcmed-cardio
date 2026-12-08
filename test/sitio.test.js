import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { CALCULADORAS, CATEGORIAS } from "../js/registro.js";

const raiz = fileURLToPath(new URL("..", import.meta.url));

function leerPrecache() {
  const src = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const version = src.match(/const CACHE_VERSION = "([^"]+)";/);
  const bloque = src.match(/const PRECACHE = \[([\s\S]*?)\];/);
  assert.ok(version && bloque, "sw.js debe declarar CACHE_VERSION y PRECACHE");
  const archivos = [...bloque[1].matchAll(/"([^"]+)"/g)].map((coincidencia) => coincidencia[1]);
  return { src, version: version[1], archivos };
}

function archivosDeTexto(directorio, acumulado = []) {
  for (const nombre of readdirSync(directorio)) {
    if (nombre === ".git" || nombre === "node_modules" || nombre === "test" || nombre === ".github") {
      continue;
    }
    const ruta = join(directorio, nombre);
    if (statSync(ruta).isDirectory()) {
      archivosDeTexto(ruta, acumulado);
      continue;
    }
    if (/\.(html|css|js|webmanifest|json)$/.test(nombre)) acumulado.push(ruta);
  }
  return acumulado;
}

test("el registro tiene las cuatro categorías y la BSA establecida", () => {
  assert.deepEqual(
    CATEGORIAS.map((categoria) => categoria.nombre),
    ["Fármacos", "Ecocardiografía", "Riesgo", "Otras"],
  );
  assert.equal(CALCULADORAS.length, 1);
  const bsa = CALCULADORAS[0];
  assert.equal(bsa.id, "bsa");
  assert.equal(bsa.categoria, "otras");
  assert.equal(bsa.estado, "establecida");
  assert.equal(bsa.ruta, "calculadoras/bsa/");
  assert.equal(bsa.nombre, "Superficie corporal (BSA)");
});

test("cada calculadora registrada existe y entra en la precaché", () => {
  const { archivos } = leerPrecache();
  for (const calculadora of CALCULADORAS) {
    assert.ok(["establecida", "experimental"].includes(calculadora.estado));
    assert.ok(CATEGORIAS.some((categoria) => categoria.id === calculadora.categoria));
    const indice = `${calculadora.ruta}index.html`;
    const script = `${calculadora.ruta}main.js`;
    assert.equal(existsSync(join(raiz, indice)), true, indice);
    assert.equal(existsSync(join(raiz, script)), true, script);
    assert.ok(archivos.includes(`./${indice}`), `falta ./` + indice);
    assert.ok(archivos.includes(`./${script}`));
  }
});

test("la precaché versionada apunta a archivos locales existentes", () => {
  const { version, archivos, src } = leerPrecache();
  assert.match(version, /^[0-9]+$/);
  assert.ok(archivos.length >= 10);
  assert.match(src, /skipWaiting/);
  assert.match(src, /clients\.claim/);
  assert.match(src, /caches\.delete/);
  assert.match(src, /method !== "GET"/);
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|document\.cookie/);

  for (const archivo of archivos) {
    assert.match(archivo, /^\.\//);
    assert.equal(archivo.includes(".."), false);
    const relativo = archivo.slice(2);
    const ruta = join(raiz, relativo);
    assert.equal(existsSync(ruta), true, archivo);
    assert.ok(statSync(ruta).size > 0, archivo);
  }
});

test("los iconos PNG tienen el tamaño declarado", () => {
  const esperados = {
    "icons/icon-192.png": 192,
    "icons/icon-512.png": 512,
    "icons/icon-maskable-192.png": 192,
    "icons/icon-maskable-512.png": 512,
  };
  for (const [relativo, lado] of Object.entries(esperados)) {
    const buffer = readFileSync(join(raiz, relativo));
    assert.deepEqual([...buffer.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(buffer.readUInt32BE(16), lado);
    assert.equal(buffer.readUInt32BE(20), lado);
  }
});

test("la interfaz cita las referencias y el aviso, y no carga terceros", () => {
  const bsa = readFileSync(new URL("../calculadoras/bsa/main.js", import.meta.url), "utf8");
  assert.match(bsa, /N Engl J Med\. 1987;317:1098/);
  assert.match(bsa, /Arch Intern Med\. 1916;17:863/);
  assert.match(bsa, /Mosteller RD/);
  assert.match(bsa, /DuBois D, DuBois EF/);

  const plantilla = readFileSync(new URL("../js/plantilla.js", import.meta.url), "utf8");
  assert.match(plantilla, /Experimental \/ sin validación externa/);
  const inicio = readFileSync(new URL("../js/inicio.js", import.meta.url), "utf8");
  assert.match(inicio, /Próximamente/);

  const htmlInicio = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const htmlBsa = readFileSync(new URL("../calculadoras/bsa/index.html", import.meta.url), "utf8");
  for (const html of [htmlInicio, htmlBsa]) {
    assert.match(html, /lang="es-MX"/);
    assert.match(html, /Herramienta de apoyo\. No sustituye el juicio clínico\./);
    assert.match(html, /manifest\.webmanifest/);
    assert.doesNotMatch(html, /https?:\/\//);
  }

  assert.equal(existsSync(join(raiz, ".nojekyll")), true);

  const prohibido = /https?:\/\/|localStorage|sessionStorage|indexedDB|document\.cookie|googletagmanager|google-analytics|cdnjs|unpkg|jsdelivr/i;
  for (const ruta of archivosDeTexto(raiz)) {
    const texto = readFileSync(ruta, "utf8");
    assert.doesNotMatch(texto, prohibido, ruta);
  }
});
