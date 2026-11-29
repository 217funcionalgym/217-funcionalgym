import { useEffect } from "react";
import type { Pagina } from "../config/paginas";
import { contenidoRobots, urlPagina } from "../config/seo";

// Devuelve la etiqueta del <head> que cumple el selector; si no existe, la crea.
function etiquetaDelHead(selector: string, crear: () => HTMLElement): HTMLElement {
  const existente = document.head.querySelector<HTMLElement>(selector);
  if (existente) return existente;
  const nueva = crear();
  document.head.append(nueva);
  return nueva;
}

// Al entrar en cada página: título de la pestaña, descripción, canonical y robots.
// Las etiquetas vienen del HTML (vite.config.ts) y aquí solo se cambian;
// solo se crean si faltan (la 404 quita el canonical), así nunca hay duplicados.
export function useMetadatos(pagina: Pagina): void {
  useEffect(() => {
    document.title = pagina.titulo;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", pagina.descripcion);

    // canonical: la dirección "oficial" de la página. La 404 no tiene.
    if (pagina.indexar !== false) {
      etiquetaDelHead('link[rel="canonical"]', () =>
        Object.assign(document.createElement("link"), { rel: "canonical" }),
      ).setAttribute("href", urlPagina(pagina.ruta));
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
    }

    // robots: "noindex" en la 404 y fotos grandes en las demás.
    etiquetaDelHead('meta[name="robots"]', () =>
      Object.assign(document.createElement("meta"), { name: "robots" }),
    ).setAttribute("content", contenidoRobots(pagina));
  }, [pagina]);
}