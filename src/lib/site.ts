/**
 * Store facts. Everything here was read from kyshmysh.com on 30 Nov 2026
 * (homepage, /pages/shipping-policy, /pages/refund-exchange-policy, /pages/contact-us).
 * Update this file — not the components — when a policy or detail changes.
 */
export const site = {
  name: "Kyshmysh",
  url: "https://www.kyshmysh.com",
  tagline: "Be bold | Be boho | Be you",
  description:
    "Kyshmysh is a Dubai fashion label of printed cotton kaftans, dresses, kimonos, co-ord sets, loungewear, bags and jewellery — made in small batches with craftspeople.",
  currency: "AED",
  email: "hello@kyshmysh.com",
  phone: "+971554535620",
  phoneDisplay: "+971 55 453 5620",
  location: "Dubai, United Arab Emirates",
  instagram: { handle: "@kyshmyshdubai", url: "https://www.instagram.com/kyshmyshdubai/" },
  /** Verified: "Delivery is free for order over AED 400 within the UAE." */
  freeShippingThreshold: 400,
  shippingRates: [
    { area: "Dubai", price: 16 },
    { area: "Sharjah", price: 16 },
    { area: "Abu Dhabi", price: 19 },
    { area: "RAK & Umm al Quwain", price: 20 },
  ],
  deliveryNote: "Orders are delivered within 2 days within the UAE — in most cases, the next day.",
  returnsSummary:
    "Exchanges within 7 days of delivery on unused, unworn items in original packaging. Faulty items can be returned within 7 days for a full refund (shipping not included).",
  /** The live Shopify store — checkout hands off here via cart permalinks. */
  checkoutHost: "https://www.kyshmysh.com",
};

/** Customer words as published on the kyshmysh.com homepage. */
export const testimonials = [
  {
    quote:
      "You never disappoint. I am always loving your fabric and the styles are just so beautiful. Can't wait to take my sets to my next travel.",
    name: "Sandra",
    place: "Dubai",
    rating: 5,
  },
  {
    quote:
      "I'm always nervous ordering clothes online because you never know if they'll actually fit right? But wow, the sizing chart was spot on!",
    name: "Karen",
    place: "Dubai",
    rating: 5,
  },
  {
    quote:
      "I despise taking pictures of myself but just had to today because these kimonos made me feel so comfortable with myself and just brightened everything up!",
    name: "Amritha",
    rating: 5,
  },
  {
    quote:
      "Received my order yesterday — kimono and pj's. Absolutely delighted with the quality and the prints!! Would be happy to recommend to anyone thinking to try.",
    name: "Suzanne",
    rating: 5,
  },
  {
    quote:
      "Thank you for the pyjamas, even nicer in real life than the pictures! My mum is going to love them!",
    name: "Nadia",
    rating: 5,
  },
  {
    quote:
      "Today, it's my mom's birthday. She's 80 years old. The perfect kimono for her spa day. Quick delivery… super quality… happiness at home.",
    name: "Florence",
    rating: 4,
  },
] as const;

/** The four values the live homepage lists. */
export const values = [
  { title: "Breathable cotton", text: "Easy, airy fabrics chosen for warm Dubai days." },
  { title: "Small batch", text: "Made in limited runs, so prints stay special." },
  { title: "Slow fashion", text: "Hand block and screen printed — tiny variations are part of the charm." },
  { title: "Effortless wear", text: "Relaxed silhouettes you can live, travel and lounge in." },
];

/** Top-level shop categories. `handles` are the Shopify collections that roll up into each. */
export const categories = [
  { key: "dresses", tone: "#d8dfec", fill: "#b9c6de", label: "Dresses", handle: "dresses", handles: ["dresses", "maxi-dresses", "midi-dresses", "short", "long", "dahlia", "muse", "sway", "fleur-collection", "sleeveless"] },
  { key: "kaftans", tone: "#efd9c8", fill: "#e0b99c", label: "Kaftans", handle: "kaftan", handles: ["kaftan", "long-kaftan", "midi-kaftan", "frill-kaftan", "kaftan-set"] },
  { key: "kimonos", tone: "#f3d6df", fill: "#e7b3c4", label: "Kimonos", handle: "kimonos", handles: ["kimonos"] },
  { key: "co-ords", tone: "#e1e8c6", fill: "#c9d6a3", label: "Co-ord sets", handle: "co-ord-set", handles: ["co-ord-set", "2-piece-set", "3-piece-set", "skirt-sets", "pants-sets", "shorts-sets"] },
  { key: "loungewear", tone: "#e6dcee", fill: "#cdbbdd", label: "Loungewear", handle: "loungewear", handles: ["loungewear"] },
  { key: "jackets", tone: "#e9e0cf", fill: "#d4c3a3", label: "Jackets", handle: "jackets", handles: ["jackets"] },
  { key: "bags", tone: "#efe2c4", fill: "#dfc690", label: "Bags", handle: "bags", handles: ["bags", "quilted-tote-bags", "wash-bags", "sling-bags"] },
  { key: "jewelry", tone: "#f0e3c2", fill: "#d9bd7c", label: "Jewellery", handle: "jewelry", handles: ["jewelry", "gold-plated-jewelry", "gold-plated-earrings", "gold-plated-necklaces"] },
  { key: "men", tone: "#d9e0dc", fill: "#b6c4bd", label: "Men", handle: "men", handles: ["men"] },
] as const;

export type NavGroup = { title: string; href: string; links: { label: string; href: string }[] };

export const megaMenu: NavGroup[] = [
  {
    title: "Dresses",
    href: "/collections/dresses",
    links: [
      { label: "All dresses", href: "/collections/dresses" },
      { label: "Maxi dresses", href: "/collections/maxi-dresses" },
      { label: "Midi dresses", href: "/collections/midi-dresses" },
      { label: "Short dresses", href: "/collections/short" },
      { label: "Dahlia", href: "/collections/dahlia" },
      { label: "Sway", href: "/collections/sway" },
      { label: "Fleur collection", href: "/collections/fleur-collection" },
    ],
  },
  {
    title: "Kaftans & Kimonos",
    href: "/collections/kaftan",
    links: [
      { label: "All kaftans", href: "/collections/kaftan" },
      { label: "Long kaftans", href: "/collections/long-kaftan" },
      { label: "Midi kaftans", href: "/collections/midi-kaftan" },
      { label: "Kaftan sets", href: "/collections/kaftan-set" },
      { label: "Kimonos", href: "/collections/kimonos" },
      { label: "Jackets", href: "/collections/jackets" },
    ],
  },
  {
    title: "Sets & Lounge",
    href: "/collections/co-ord-set",
    links: [
      { label: "Co-ord sets", href: "/collections/co-ord-set" },
      { label: "Skirt sets", href: "/collections/skirt-sets" },
      { label: "Pants sets", href: "/collections/pants-sets" },
      { label: "Shorts sets", href: "/collections/shorts-sets" },
      { label: "Loungewear & pyjamas", href: "/collections/loungewear" },
      { label: "Men", href: "/collections/men" },
    ],
  },
  {
    title: "Accessories",
    href: "/collections/accessories",
    links: [
      { label: "All accessories", href: "/collections/accessories" },
      { label: "Quilted tote bags", href: "/collections/quilted-tote-bags" },
      { label: "Wash bags", href: "/collections/wash-bags" },
      { label: "Sling bags", href: "/collections/sling-bags" },
      { label: "Gold plated earrings", href: "/collections/gold-plated-earrings" },
      { label: "Gold plated necklaces", href: "/collections/gold-plated-necklaces" },
    ],
  },
];

export const primaryNav = [
  { label: "New in", href: "/collections/all?sort=newest" },
  { label: "Dresses", href: "/collections/dresses" },
  { label: "Kaftans", href: "/collections/kaftan" },
  { label: "Kimonos", href: "/collections/kimonos" },
  { label: "Loungewear", href: "/collections/loungewear" },
  { label: "Accessories", href: "/collections/accessories" },
  { label: "Men", href: "/collections/men" },
];

export const footerNav = {
  shop: [
    { label: "All collections", href: "/collections" },
    { label: "Dresses", href: "/collections/dresses" },
    { label: "Kaftans", href: "/collections/kaftan" },
    { label: "Kimonos", href: "/collections/kimonos" },
    { label: "Co-ord sets", href: "/collections/co-ord-set" },
    { label: "Loungewear", href: "/collections/loungewear" },
    { label: "Bags", href: "/collections/bags" },
    { label: "Jewellery", href: "/collections/jewelry" },
  ],
  help: [
    { label: "Shipping policy", href: "/pages/shipping-policy" },
    { label: "Refund & exchange", href: "/pages/refund-exchange-policy" },
    { label: "Washing instructions", href: "/pages/washing-instructions" },
    { label: "Contact us", href: "/pages/contact-us" },
  ],
  about: [
    { label: "About us", href: "/pages/about-us" },
    { label: "Journal", href: "/blogs/news" },
    { label: "Privacy policy", href: "/pages/privacy-policy" },
    { label: "Terms & conditions", href: "/pages/terms-and-conditions" },
  ],
};
