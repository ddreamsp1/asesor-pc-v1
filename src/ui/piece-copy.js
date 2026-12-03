// Textos de cada pieza para la pantalla de detalle. Cada hueco describe qué hace, dónde va
// y qué pasa si se cambia más adelante. Los textos son estáticos; los datos concretos salen del catálogo.

export const SLOT_ORDER = ["cpu", "motherboard", "ram", "storage", "cooler", "psu", "case", "gpu"];

export const SLOT_NUMBER = Object.fromEntries(SLOT_ORDER.map((slot, index) => [slot, index + 1]));

export const SLOT_LABEL = {
  cpu: "Procesador",
  motherboard: "Placa base",
  ram: "Memoria",
  storage: "Disco",
  cooler: "Disipador",
  psu: "Fuente",
  case: "Caja",
  gpu: "Gráfica"
};

export const PIECE_COPY = {
  cpu: {
    what: "Ejecuta el sistema y tus programas. Aporta más núcleos para multitarea pesada y cargas sostenidas.",
    where: "Zócalo central de la placa base, bajo el disipador.",
    change:
      "Casi nadie la cambia dejando la placa: suele obligar a desmontar la refrigeración y, a menudo, a cambiar también la placa.",
    notice: "Calor y consumo notables bajo carga sostenida. Conviene un disipador de calidad."
  },
  motherboard: {
    what: "Es la pieza que conecta todo: procesador, memoria, almacenamiento y gráfica.",
    where: "Fija en el fondo de la caja, con los conectores hacia la parte trasera.",
    change:
      "Cambiarla obliga a revisar la CPU y la memoria, porque el socket y el tipo de RAM tienen que coincidir.",
    notice: "Define cuántas ranuras de memoria, discos M.2 y puertos tendrás para ampliar."
  },
  ram: {
    what: "Guarda los programas y datos que estás usando en ese momento.",
    where: "Ranuras alargadas junto al procesador.",
    change:
      "Añadir memoria es sencillo si quedan ranuras libres. Cambiar el tipo de memoria obliga a cambiar también la placa.",
    notice: "Más memoria evita ralentizaciones con varias aplicaciones y modelos de IA grandes."
  },
  storage: {
    what: "Guarda el sistema, tus programas y tus archivos. Es un SSD NVMe que se conecta directamente a la placa.",
    where: "Ranura M.2 de la placa base, normalmente bajo un disipador pequeño.",
    change: "Cambiar el disco es fácil, siempre que la placa tenga una ranura M.2 libre del mismo tipo.",
    notice: "El arranque y las cargas de programas se notan más que con un disco mecánico."
  },
  cooler: {
    what: "Saca el calor del procesador para que no baje su rendimiento.",
    where: "Sobre el procesador, sujeto a la placa base.",
    change:
      "Cambiarlo es sencillo, pero debe ser compatible con el socket de la placa y caber en la caja.",
    notice: "Un disipador más grande suele ser más silencioso a la misma temperatura."
  },
  psu: {
    what: "Alimenta todas las piezas con la tensión que necesitan.",
    where: "Compartimento inferior o trasero de la caja.",
    change:
      "Cambiarla es sencillo si la nueva tiene potencia suficiente y el formato ATX de la caja.",
    notice: "Conviene dejar margen de potencia para ampliar la gráfica más adelante."
  },
  case: {
    what: "Protege las piezas y ordena el flujo de aire entre ellas.",
    where: "Es la carcasa que lo contiene todo.",
    change: "Cambiarla exige comprobar que admite la placa base, la gráfica y el disipador elegidos.",
    notice: "Su tamaño decide la longitud máxima de la gráfica y la altura del disipador."
  },
  gpu: {
    what: "Acelera los modelos de IA en tu equipo gracias a su memoria de vídeo.",
    where: "Ranura PCIe horizontal y larga de la placa base, hacia el frontal de la caja.",
    change:
      "Es de las piezas más fáciles de cambiar, si la caja y la fuente tienen margen.",
    notice: "Calor notable y ventiladores audibles a plena carga. Ocupa bastante espacio."
  }
};
