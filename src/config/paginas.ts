export type Pagina = {
  ruta: string;
  titulo: string;
  descripcion: string;
  // false: Google no la guarda y no va en el sitemap (solo la 404).
  indexar?: false;
};

const marca = "217 Funcional GYM";

export const paginas = {
  inicio: {
    ruta: "/",
    titulo: marca,
    descripcion:
      "Entrenamiento de fuerza y clases funcionales en Ugena (Toledo). Consulta nuestros servicios, tarifas y horarios.",
  },
  horario: {
    ruta: "/horarios",
    titulo: `Horario | ${marca}`,
    descripcion:
      "Consulta el horario de 217 Funcional GYM en Ugena (Toledo) y planifica tus entrenamientos.",
  },
  servicios: {
    ruta: "/servicios",
    titulo: `Servicios | ${marca}`,
    descripcion:
      "Descubre los servicios de 217 Funcional GYM, tu gimnasio de entrenamiento funcional en Ugena (Toledo).",
  },
  tarifas: {
    ruta: "/tarifas",
    titulo: `Tarifas | ${marca}`,
    descripcion:
      "Consulta las tarifas de 217 Funcional GYM en Ugena (Toledo): sin matrícula y sin permanencia.",
  },
  sobreNosotros: {
    ruta: "/sobre-nosotros",
    titulo: `Sobre nosotros | ${marca}`,
    descripcion:
      "Conoce 217 Funcional GYM: nuestro espacio y nuestra forma de entrenar en Ugena (Toledo).",
  },
  ubicacion: {
    ruta: "/ubicacion",
    titulo: `Ubicación | ${marca}`,
    descripcion:
      "Cómo llegar a 217 Funcional GYM: Polígono Industrial La Frontera, Ugena (Toledo).",
  },
  contacto: {
    ruta: "/contacto",
    titulo: `Contacto | ${marca}`,
    descripcion:
      "Contacta con 217 Funcional GYM por teléfono, WhatsApp, Instagram o email. Estamos en Ugena (Toledo).",
  },
  avisoLegal: {
    ruta: "/aviso-legal",
    titulo: `Aviso legal | ${marca}`,
    descripcion:
      "Aviso legal e información del titular del sitio web de 217 Funcional GYM.",
  },
  privacidad: {
    ruta: "/privacidad",
    titulo: `Política de privacidad | ${marca}`,
    descripcion:
      "Cómo trata 217 Funcional GYM los datos personales de las personas que contactan con el gimnasio.",
  },
  cookies: {
    ruta: "/cookies",
    titulo: `Política de cookies | ${marca}`,
    descripcion:
      "Información sobre las cookies y los servicios de terceros que utiliza el sitio web de 217 Funcional GYM.",
  },
  noEncontrada: {
    ruta: "*",
    titulo: `Página no encontrada | ${marca}`,
    descripcion: "La dirección que buscas no existe o ha cambiado de sitio.",
    indexar: false,
  },
} as const satisfies Record<string, Pagina>;