import type { Lang, Product } from "./sdk-ui";

// Example content for the Chat SDK showcase, in English (default) and
// Spanish. Brands, products and prices are illustrative.

// PIPA packaging: transparent PNGs, shown straight on the card.
const pack = (name: string) => `url(/images/pipa/${name}.png) 50% 35% / contain no-repeat`;

const IMG = {
  cookies: pack("cookies"),
  cola: pack("cola"),
  chips: pack("chips"),
  water: pack("water"),
  coffee: pack("coffee"),
  juice: "linear-gradient(135deg, #ffd07a 0%, #ff9a3c 100%)",
  camel: "radial-gradient(circle at 40% 35%, #e3b98a 0%, #b9824f 60%, #8a5a32 100%)",
  black: "radial-gradient(circle at 40% 35%, #5a5a5a 0%, #2a2a2a 60%, #111 100%)",
  olive: "radial-gradient(circle at 40% 35%, #a9ad7a 0%, #7a7f4c 60%, #545833 100%)",
};

export function content(lang: Lang) {
  const en = lang === "en";

  const groceries: Product[] = [
    { name: en ? "Oatmeal chocolate chip cookies" : "Galletas de avena con chispas", price: en ? 18.9 : 270, salePrice: en ? 16.9 : 245, subunits: 12, unitName: en ? "box" : "caja", subunitName: en ? "piece" : "pieza", unitsAdded: 2, image: IMG.cookies },
    { name: en ? "Cola soda 20 oz" : "Refresco de cola 600 ml", price: en ? 21.5 : 312, subunits: 24, unitName: en ? "case" : "caja", subunitName: en ? "bottle" : "botella", unitsAdded: 3, image: IMG.cola },
    { name: en ? "Sea salt potato chips" : "Papas fritas sal de mar", price: en ? 13.75 : 198, subunits: 10, unitName: en ? "box" : "caja", subunitName: en ? "bag" : "bolsa", unitsAdded: 1, image: IMG.chips },
    { name: en ? "Still water 1 L" : "Agua natural 1 L", price: en ? 10.8 : 156, subunits: 12, unitName: en ? "pack" : "paquete", subunitName: en ? "bottle" : "botella", unitsAdded: 2, image: IMG.water },
  ];

  // The full PIPA catalog: the photo order's four products plus iced coffee,
  // for the product list and carousel pages.
  const catalog: Product[] = [
    ...groceries,
    { name: en ? "Iced coffee 300 ml" : "Café frío 300 ml", price: en ? 19.2 : 276, salePrice: en ? 16.8 : 240, subunits: 6, unitName: en ? "pack" : "paquete", subunitName: en ? "bottle" : "botella", unitsAdded: 1, image: IMG.coffee },
  ];

  const voiceOrder: Product[] = [
    { ...groceries[1], unitsAdded: 3 },
    { ...groceries[0], unitsAdded: 2 },
    { ...groceries[3], unitsAdded: 1 },
  ];

  const totals = {
    photo: en ? "$133.65" : "$1,936.00",
    voice: en ? "$109.10" : "$1,582.00",
  };

  const bags: Product[] = [
    { name: en ? "Valentina tote · Camel" : "Bolsa Valentina · Camel", price: en ? 289 : 4890, unitName: en ? "piece" : "pieza", unitsAdded: 1, image: IMG.camel },
    { name: en ? "Valentina tote · Black" : "Bolsa Valentina · Negro", price: en ? 289 : 4890, unitName: en ? "piece" : "pieza", unitsAdded: 1, image: IMG.black },
    { name: en ? "Valentina tote · Olive" : "Bolsa Valentina · Olivo", price: en ? 289 : 4890, salePrice: en ? 249 : 4190, unitName: en ? "piece" : "pieza", unitsAdded: 1, image: IMG.olive },
  ];

  return {
    groceries,
    catalog,
    voiceOrder,
    bags,
    shop: "PIPA",
    store: "Maison",

    photo: {
      listTitle: en ? "Restock" : "Pedido",
      listItems: en
        ? ["2 boxes oatmeal cookies", "3 cases cola", "1 box chips", "2 packs water"]
        : ["2 cajas galletas avena", "3 cajas refresco cola", "1 caja papas", "2 paq. agua 1L"],
      read: en
        ? "I read your list and found **4 products**. Quantities are already filled in. Adjust anything before adding it to your cart."
        : "Leí tu lista y encontré **4 productos**. Ya puse las cantidades; ajusta lo que necesites antes de agregarlos al carrito.",
      addAll: en ? "Looks good, add everything" : "Así está bien, agrega todo",
      confirmTitle: en ? "Confirm your order" : "Confirma tu pedido",
      confirmBody: en ? `4 products · ${totals.photo}` : `4 productos · ${totals.photo}`,
      confirmButton: en ? "Confirm order" : "Confirmar pedido",
      goToCart: en ? "Go to cart" : "Ir al carrito",
      done: en ? "Done! Your order arrives **tomorrow between 9 and 11 am**." : "¡Listo! Tu pedido llega **mañana entre 9 y 11 am**.",
    },

    text: {
      order: en
        ? "Hi! 3 cases of cola, 2 boxes of the oatmeal cookies and 1 pack of water please"
        : "Hola! 3 cajas de coca, 2 de las galletas de avena y 1 paquete de agua porfa",
      matched: en ? "Got it, here's your order:" : "Va, este es tu pedido:",
    },

    voice: {
      heard: en ? "Here's what I heard:" : "Esto es lo que entendí:",
      transcript: en
        ? "*“Hi, send me three cases of cola, two boxes of the oatmeal cookies and a pack of water.”*"
        : "*“Hola, mándame tres cajas de refresco de cola, dos de las galletas de avena y un paquete de agua.”*",
      matched: en ? "I matched it to these products:" : "Lo encontré en estos productos:",
      anythingElse: en ? "Anything else for this order?" : "¿Algo más para este pedido?",
      replies: en ? ["That's all", "Add chips too"] : ["Es todo", "Agrega papas también"],
      thatsAll: en ? "That's all" : "Es todo",
      confirmBody: en ? `3 products · ${totals.voice}` : `3 productos · ${totals.voice}`,
    },

    product: {
      pageName: en ? "Valentina leather tote" : "Bolsa de piel Valentina",
      pagePrice: en ? "$289.00" : "$4,890.00",
      pageDesc: en
        ? "Full-grain leather tote with an interior zip pocket and magnetic closure. Fits a 14” laptop."
        : "Bolsa tote de piel con bolsillo interior y cierre magnético. Cabe una laptop de 14”.",
      addToBag: en ? "Add to bag" : "Agregar a la bolsa",
      chatWithUs: en ? "Ask us anything" : "Pregúntanos",
      opener: en
        ? "Looking at the **Valentina tote**? I can help with dimensions, colors or store availability."
        : "¿Viendo la **bolsa Valentina**? Te ayudo con medidas, colores o disponibilidad en tienda.",
      replies: en ? ["Other colors?", "Dimensions?", "In store?"] : ["¿Otros colores?", "¿Medidas?", "¿En tienda?"],
      colors: en ? "Other colors?" : "¿Otros colores?",
      colorsAnswer: en ? "It comes in three colors, and the olive one is **on sale** this week:" : "Viene en tres colores y el olivo está **en oferta** esta semana:",
      askStore: en ? "Is the black one available at the Santa Fe store?" : "¿Hay en negro en la tienda de Santa Fe?",
      storeAnswer: en
        ? "Yes, there are **2 left** at Santa Fe. I can hold one for you for 24 hours."
        : "Sí, quedan **2 piezas** en Santa Fe. Puedo apartarte una por 24 horas.",
      hold: en ? "Hold one for me" : "Apártamela",
      directions: en ? "Get directions" : "Cómo llegar",
    },

    welcome: {
      text: en ? "**Hi there! I'm Pipa.**\nReady to restock your store?" : "**¡Hola! Soy Pipa.**\n¿Surtimos tu tienda?",
      replies: en ? ["Place an order", "See promotions", "Track my order"] : ["Hacer un pedido", "Ver promociones", "Rastrear mi pedido"],
    },
  };
}
