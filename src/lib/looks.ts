/**
 * Hero lookbook: nine studio cut-outs, each matched by eye to the product photo on kyshmysh.com.
 * `tint` is the hero background while the look is centred; `deep` colours the giant word.
 * Cut-outs live in public/images/looks (source: kyshmysh-ads/cut, Apple Vision masks).
 */
export type LookDef = {
  key: string;
  handle: string;
  word: string;
  tint: string;
  deep: string;
  image: { src: string; width: number; height: number };
};

export const looks: LookDef[] = [
  { key: "liana", handle: "liana-midi-dress", word: "ochre", tint: "#f1e2cb", deep: "#c9a274", image: { src: "/images/looks/liana.webp", width: 763, height: 1400 } },
  { key: "breeza", handle: "breeza-long-kaftan", word: "indigo", tint: "#dbe3f0", deep: "#8ea2c6", image: { src: "/images/looks/breeza.webp", width: 761, height: 1400 } },
  { key: "delilah", handle: "delilah-midi-dress", word: "coral", tint: "#f6dcd3", deep: "#e0907c", image: { src: "/images/looks/delilah.webp", width: 540, height: 1400 } },
  { key: "lavinia", handle: "lavinia-short-dress", word: "fern", tint: "#e3ebd2", deep: "#9fb57a", image: { src: "/images/looks/lavinia.webp", width: 768, height: 1400 } },
  { key: "amethyst", handle: "amethyst-short-dress", word: "lilac", tint: "#e6e2f6", deep: "#a59bd6", image: { src: "/images/looks/amethyst.webp", width: 524, height: 1400 } },
  { key: "soleia", handle: "soleia-kaftan-dress", word: "scarlet", tint: "#f6d9d6", deep: "#d9776c", image: { src: "/images/looks/soleia.webp", width: 599, height: 1400 } },
  { key: "serena", handle: "serena-kaftan-dress", word: "peach", tint: "#f8e3d8", deep: "#e3a184", image: { src: "/images/looks/serena.webp", width: 619, height: 1400 } },
  { key: "azura", handle: "azura-kaftan", word: "rose", tint: "#f8dde7", deep: "#e094b0", image: { src: "/images/looks/azura.webp", width: 648, height: 1400 } },
  { key: "isla", handle: "isla-midi-dress", word: "mauve", tint: "#eee2e6", deep: "#bf9aa6", image: { src: "/images/looks/isla.webp", width: 670, height: 1400 } },
];
