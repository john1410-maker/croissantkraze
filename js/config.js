/* ==========================================================================
   CROISSANT KRAZE — BUSINESS SETTINGS
   --------------------------------------------------------------------------
   Edit this ONE file to update your phone number, prices, flavours,
   delivery days, cutoff time, slots, fees and drop-off zones.
   Everything marked [INSERT ...] should be replaced with your real details.
   ========================================================================== */

const BIZ = {
  name: "Croissant Kraze",

  // WhatsApp number that receives every question and order.
  // International format, DIGITS ONLY: country code + number, no leading 0.
  // Your number 010-934 5170  →  60 10 934 5170  →  "60109345170"
  // Change this one value to update every WhatsApp button on the site.
  whatsapp: "60109345170",
  whatsappDisplay: "+60 10-934 5170", // how the number is shown on the page

  area: "Universiti Malaysia Sabah, Sabah", // [INSERT CAMPUS / AREA]
  hours: "Mon – Sat · 9:00 AM – 8:00 PM",  // [INSERT OPERATING HOURS]
  payment: "DuitNow QR or cash on delivery", // [INSERT PAYMENT METHOD]

  // ------------------------------------------------------------------------
  // MENU — add, remove or edit flavours here.
  // price = number only (no "RM"). tone controls the card colours:
  // "savory" | "biscoff" | "choc". icon: "burger" | "cookie" | "choc".
  // photo: path to the real product photo inside images/ (already filled in).
  //        Leave "" to show the illustrated placeholder instead.
  // photoAlt: descriptive alt text for accessibility and image SEO.
  // ------------------------------------------------------------------------
  menu: [
    {
      id: "big-mac",
      name: "Big Mac Croissant",
      tag: "Savory",
      tone: "savory",
      icon: "burger",
      price: 9.0, // [INSERT PRICE]
      photo: "images/big-mac-croissant.jpg",
      photoAlt:
        "Big Mac Croissant — flaky croissant stacked with sliced beef, red onion rings and fresh greens",
      blurb:
        "Savoury beef, melty cheese and our signature special sauce, folded into a buttery, flaky croissant. All the burger energy — none of the bun.",
      fills: ["Beef", "Cheese", "Special sauce"]
    },
    {
      id: "white-biscoff",
      name: "White Biscoff Croissant",
      tag: "Sweet",
      tone: "biscoff",
      icon: "cookie",
      price: 10.0, // [INSERT PRICE]
      photo: "images/white-biscoff-croissant.jpg",
      photoAlt:
        "White Biscoff Croissant topped with white chocolate cream, a Lotus Biscoff biscuit and biscuit crumbs",
      blurb:
        "Creamy white chocolate and Lotus Biscoff spread with a crunchy biscuit crumb, tucked inside a golden, pull-apart croissant.",
      fills: ["White chocolate", "Biscoff spread", "Biscuit crumb"]
    },
    {
      id: "chocolate",
      name: "Chocolate Croissant",
      tag: "Sweet",
      tone: "choc",
      icon: "choc",
      price: 8.0, // [INSERT PRICE]
      photo: "images/chocolate-croissant.jpg",
      photoAlt:
        "Chocolate croissant (pain au chocolat) with dark chocolate stripes, fresh from the bakery",
      blurb:
        "The classic, done properly. Rich melted chocolate in every layer of a crisp, buttery croissant — best eaten warm, napkin ready.",
      fills: ["Dark chocolate", "Butter layers", "Sea salt"]
    }
  ],

  // ------------------------------------------------------------------------
  // DELIVERY
  // days: 0 = Sunday, 1 = Monday, ... 6 = Saturday. Example [3, 6] = Wed & Sat.
  // cutoffHour/Minute: order deadline on the DAY BEFORE delivery.
  // ------------------------------------------------------------------------
  delivery: {
    days: [3, 6],            // [INSERT DELIVERY DAYS]
    cutoffHour: 18,          // 18 = 6:00 PM  [INSERT CUTOFF TIME]
    cutoffMinute: 0,
    slots: [                 // [INSERT DELIVERY TIMES]
      "11:00 AM – 1:00 PM",
      "2:00 PM – 4:00 PM",
      "5:00 PM – 7:00 PM"
    ],
    fee: 2.0,                // [INSERT DELIVERY FEE]
    freeFrom: 25.0,          // [INSERT FREE-DELIVERY THRESHOLD] (0 = always free)

    // [INSERT DELIVERY ZONES / CAMPUS DROP-OFF POINTS]
    zones: [
      { name: "Main Campus – Library Lobby", note: "Look for the Croissant Kraze tote" },
      { name: "Hostel Block A – Guardhouse", note: "Meet at the main entrance" },
      { name: "Faculty of Business – Café Area", note: "Ground floor, near the lift" }
    ]
  },

  // How many days ahead customers can choose from in the order form.
  bookingWindow: 30
};

// Make it available to every script on the page.
window.BIZ = BIZ;
