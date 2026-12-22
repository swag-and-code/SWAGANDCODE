const TIENDA = { nombre: "Swag & Code", dev: "JGTO - SC",
  info: "Lo ultimo de SWAG&CODE.",
  resenas: "https://tienda-resenas.web-y-reproductor.workers.dev" };

const APPS = {
  prodeca: {
    nombre: "ProDeca", color: "#0b8f6a", categoria: "Herramientas",
    icono: "assets/opt/prodeca.webp",
    version: "1.0.1", actualizado: "Diciembre 2026", android: "8.0 o superior",
    mb: 36,
    github: "https://github.com/swag-and-code/ProDeca/releases/download/v1.0.1/ProDeca-1.0.1.apk",
    archivo: "apk/ProDeca-1.0.1.apk",
    corta: "Consulta la tasa formal e informal y obten predicciones",
    descripcion: "ProDeca es una app para la consulta rapida de las tasas formales e informmales de divisas.\n Contiene tanto predicciones usando potentes algoritmos matematicos e IA\nComo un asistente el cual te ayuda a decidir el momento idoneo para que vendas tus dolares o compres.",
    novedades: "Optimizaciones corregidas.",
    capturas: ["assets/opt/prodeca_1.webp","assets/opt/prodeca_2.webp","assets/opt/prodeca_3.webp"],
    reviews: []
  },
  onespot: {
    nombre: "OneSpot", color: "#5b4bdb", categoria: "Musica", icono: "assets/opt/onespot.webp",
    version: "1.2", actualizado: "Diciembre 2026", android: "8.0 o superior",
    mb: 18.53,
    github: "https://swag-and-code.github.io/SWAGANDCODE/apk/OneSpot-v1.2.apk",
    archivo: "apk/OneSpot-v1.2.apk",
    corta: "Reproductor de musica local similar a spotify pero gratuito y sin internet",
    descripcion: "OneSpot es un reproductor de musica local con funcionalidades unicas tales como: \n· DJ Automatico: Te reproduce canciones similares y las mezcla por ti con transiciones profesionales. \n· Estetica Unica: Usa multiples controles de calidad para organizar tu biblioteca dentro de la app de tal manera que se vea limpia y estetica. \n· Adios a las canciones sin portadas y a 'Artista Desconocido': Te da la opcion de arreglar tu biblioteca musical si lo deseas corrigiendo por cancion su (Portada, Titulo, Artista, Letra) dejandote una biblioteca musical que parece de aplicaciones profesional como Apple Music o Spotify. \n· Recap Semanal y Recap Mensual: Todos los domingos y finales de mes te da un recopilatorio de como fue tu semana/mes animado y con un moderno estilo visual. \n Y ya caballero son muchas cosas, Emisoras Personalizadas, Opcion de compartir tarjetas con la letra de canciones, compartir albumes, ver colaboraciones de artistas y cantidad de cosas mas porque soy lo mejor que le ha pasado a este pais de nada,  ",
    novedades: "· Multiples arneses de seguridad para que la app nunca ocupe demasiado espacio ni consuma bateria de manera innecesaria\n· tambien autolimpieza para que limpie su propia DB si pasa de 60mb. \n· La app funciona de manera 100% funcional sin internet, solo necesitas internet si activas las opciones de actualizar portadas, titulos o letras y es opcional.\n· 1.1 - Mejorado la limpieza de titulos y artistas de canciones, Ahora se limpian mas etiquetas como 'VEVO' 'OFFICIAL VIDEO' 'OFFICIAL AUDIO' entre otras.",
    capturas: ["assets/opt/onespot_promo_1.webp","assets/opt/onespot_promo_2.webp","assets/opt/onespot_promo_3.webp","assets/opt/onespot_promo_4.webp","assets/opt/onespot_promo_5.webp","assets/opt/onespot_promo_6.webp","assets/opt/onespot_promo_7.webp"], reviews: []
  }
};

globalThis.APPS = APPS;
