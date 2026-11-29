import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { visualizer } from "rollup-plugin-visualizer";
import { paginas, type Pagina } from "./src/config/paginas.ts";
import {
  contenidoRobots,
  datosEstructurados,
  paginasIndexables,
  robotsTxt,
  sitemapXml,
  urlPagina,
} from "./src/config/seo.ts";

// Para meter un texto dentro de un atributo o del <title> sin romper el HTML.
const escaparHtml = (texto: string) =>
  texto
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

// Copia del index.html ya compilado con el título, la descripción, el canonical,
// los og:* y el robots de otra página. Si no encuentra alguna etiqueta, el build
// falla: mejor eso que publicar páginas con los datos de Inicio.
function cabeceraDe(html: string, pagina: Pagina): string {
  const url = urlPagina(pagina.ruta);
  const titulo = escaparHtml(pagina.titulo);
  const descripcion = escaparHtml(pagina.descripcion);
  // La 404 no tiene dirección propia: sin canonical ni og:url (null = se quita).
  const conDireccion = pagina.indexar !== false;
  const cambios: [RegExp, string | null][] = [
    [/(<title>)[^<]*(<\/title>)/, titulo],
    [/(<meta name="description" content=")[^"]*(")/, descripcion],
    [/(<link rel="canonical" href=")[^"]*(")/, conDireccion ? url : null],
    [/(<meta property="og:url" content=")[^"]*(")/, conDireccion ? url : null],
    [/(<meta property="og:title" content=")[^"]*(")/, titulo],
    [/(<meta property="og:description" content=")[^"]*(")/, descripcion],
    [/(<meta name="robots" content=")[^"]*(")/, contenidoRobots(pagina)],
  ];
  return cambios.reduce((resultado, [patron, valor]) => {
    if (!patron.test(resultado)) {
      throw new Error(`No encuentro ${patron} en index.html para ${pagina.ruta}`);
    }
    // Quitar la etiqueta entera (con el salto de línea de detrás).
    if (valor === null) {
      return resultado.replace(new RegExp(`${patron.source}[^>]*>\\s*`), "");
    }
    // Cambiar solo el valor, dejando igual lo de antes y lo de después.
    return resultado.replace(
      patron,
      (_, antes: string, despues: string) => `${antes}${valor}${despues}`,
    );
  }, html);
}

// SEO desde los datos: escribe en el <head> de index.html el título, la
// descripción, el canonical, los og:* (para compartir), el robots y la ficha del
// gimnasio. Van en el HTML porque Google, WhatsApp e Instagram los leen sin
// ejecutar JavaScript. Al navegar, useMetadatos cambia los que cambian.
function seoDesdeLosDatos(): Plugin {
  const inicio = paginas.inicio;
  const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({
    tag: "meta",
    attrs,
    injectTo: "head",
  });
  let outDir = "dist";

  return {
    name: "seo-desde-los-datos",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml() {
      return [
        { tag: "title", children: inicio.titulo, injectTo: "head" },
        meta({ name: "description", content: inicio.descripcion }),
        {
          tag: "link",
          attrs: { rel: "canonical", href: urlPagina(inicio.ruta) },
          injectTo: "head",
        },
        meta({ name: "robots", content: contenidoRobots(inicio) }),
        meta({ property: "og:url", content: urlPagina(inicio.ruta) }),
        meta({ property: "og:type", content: "website" }),
        meta({ property: "og:locale", content: "es_ES" }),
        meta({ property: "og:site_name", content: inicio.titulo }),
        meta({ property: "og:title", content: inicio.titulo }),
        meta({ property: "og:description", content: inicio.descripcion }),
        // Dirección completa: WhatsApp e Instagram no aceptan rutas relativas.
        meta({ property: "og:image", content: urlPagina("/imagen-compartir.jpg") }),
        meta({ property: "og:image:width", content: "1200" }),
        meta({ property: "og:image:height", content: "630" }),
        meta({ property: "og:image:alt", content: "Interior de 217 Funcional GYM en Ugena" }),
        meta({ name: "twitter:card", content: "summary_large_image" }),
        {
          tag: "script",
          attrs: { type: "application/ld+json" },
          // "<" escrito como \u003c: así ningún texto puede cerrar el <script>.
          children: JSON.stringify(datosEstructurados()).replaceAll("<", "\\u003c"),
          injectTo: "head",
        },
      ];
    },
    // Al terminar el build: una copia de index.html por página (dist/servicios.html…)
    // con sus datos. Netlify sirve esos archivos antes que _redirects, así cada
    // página llega a Google con su título sin ejecutar JavaScript.
    async closeBundle() {
      if (this.meta.watchMode) return;
      const html = await readFile(path.join(outDir, "index.html"), "utf8").catch(() => "");
      if (!html) return; // en `npm run dev` no hay dist/index.html
      // La precarga de la foto de portada solo sirve en Inicio (index.html):
      // se quita de las copias de las demás páginas y de la 404.
      const htmlPaginas = html.replace(/\s*<link rel="preload" as="image"[^>]*>/, "");
      for (const pagina of paginasIndexables) {
        if (pagina.ruta === inicio.ruta) continue; // Inicio ya es index.html
        // Archivo suelto (servicios.html), no carpeta: así Netlify sirve
        // /servicios sin redirigir a /servicios/ y coincide con el canonical.
        await writeFile(
          path.join(outDir, `${pagina.ruta.slice(1)}.html`),
          cabeceraDe(htmlPaginas, pagina),
        );
      }
      // 404 de verdad: _redirects la servirá con código 404 en cualquier
      // dirección que no exista.
      await writeFile(path.join(outDir, "404.html"), cabeceraDe(htmlPaginas, paginas.noEncontrada));
    },
    // robots.txt y sitemap.xml, creados desde paginas.ts al compilar.
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robotsTxt() });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml() });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), visualizer({ open: true }), seoDesdeLosDatos()],
});