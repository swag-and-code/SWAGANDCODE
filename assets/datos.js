const TIENDA = { nombre: "Swag & Code", dev: "JGTO - SC",
  info: "Lo ultimo de SWAG&CODE.",
  resenas: "https://tienda-resenas.web-y-reproductor.workers.dev" };

const APPS = {
  prodeca: {
    nombre: "ProDeca", color: "#0b8f6a", categoria: "Herramientas",
    icono: "assets/prodeca.png",
    version: "1.0.1", actualizado: "Diciembre 2026", android: "8.0 o superior",
    mb: 36,
    github: "https://github.com/swag-and-code/ProDeca/releases/download/v1.0.1/ProDeca-1.0.1.apk",
    archivo: "apk/ProDeca-1.0.1.apk",
    corta: "Consulta la tasa formal e informal y obten predicciones",
    descripcion: "ProDeca es una app para la consulta rapida de las tasas formales e informmales de divisas.\n Contiene tanto predicciones usando potentes algoritmos matematicos e IA\nComo un asistente el cual te ayuda a decidir el momento idoneo para que vendas tus dolares o compres.",
    novedades: "Optimizaciones corregidas.",
    capturas: ["assets/prodeca_1.png","assets/prodeca_2.png","assets/prodeca_3.png"],
    reviews: [{ nombre: "chespetoni", estrellas: 5, texto: "chespeeee", fecha: "15/12/2026" }]
  },
  onespot: {
    nombre: "OneSpot", color: "#5b4bdb", categoria: "Musica", icono: "",
    version: "1.0", actualizado: "Diciembre 2026", android: "8.0 o superior",
    mb: 40,
    github: "#",
    corta: "Proyecto en desarrollo....",
    descripcion: "Proyecto aun en desarrollo, mantente atento.", novedades: "Primera versión.",
    capturas: [], reviews: []
  }
};

globalThis.APPS = APPS;
