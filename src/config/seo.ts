import { datos } from "./datos.ts";
import { paginas, type Pagina } from "./paginas.ts";

// "/contacto" -> "https://217funcionalgym.es/contacto"
export function urlPagina(ruta: string): string {
  return `${datos.siteUrl}${ruta}`;
}

// Contenido de <meta name="robots">: la 404 no se guarda en Google; en las demás,
// permiso para enseñar las fotos en grande en los resultados.
export function contenidoRobots(pagina: Pagina): string {
  return pagina.indexar === false ? "noindex" : "max-image-preview:large";
}

// Todas las páginas menos la 404 (su ruta "*" no es una dirección).
const todasLasPaginas: readonly Pagina[] = Object.values(paginas);
export const paginasIndexables = todasLasPaginas.filter(
  (p) => p.indexar !== false,
);

// Lista de páginas para Google.
export function sitemapXml(): string {
  const urls = paginasIndexables
    .map((p) => `  <url><loc>${urlPagina(p.ruta)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// Instrucciones para los robots: pueden entrar en todo y aquí tienen el sitemap.
export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${urlPagina("/sitemap.xml")}\n`;
}

// Ficha del gimnasio para Google (JSON-LD): nombre, dirección, horario, contacto.
export function datosEstructurados(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    "@id": `${urlPagina("/")}#gimnasio`,
    name: datos.name,
    legalName: datos.legal.titular,
    description: paginas.inicio.descripcion,
    url: urlPagina("/"),
    logo: urlPagina("/2177.webp"),
    image: urlPagina("/imagen-compartir.jpg"),
    telephone: datos.phone.call,
    email: datos.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: datos.address.street,
      addressLocality: datos.address.locality,
      addressRegion: datos.address.region,
      postalCode: datos.address.postalCode,
      addressCountry: datos.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: datos.geo.latitude,
      longitude: datos.geo.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: datos.horario.semana.dias,
        opens: datos.horario.semana.abre,
        closes: datos.horario.semana.cierra,
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: datos.horario.finde.dias,
        opens: datos.horario.finde.abre,
        closes: datos.horario.finde.cierra,
      },
    ],
    sameAs: [`https://www.instagram.com/${datos.instagram}`],
  };
}
