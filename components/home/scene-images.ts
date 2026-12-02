import { WORLD, MATTES, SPRITES } from "@/components/home/night/config"

/** The image component and its warm-up must ask for the same painting. */
export const DAY_PAINTING = {
  src: "/home/sky-world.webp",
  alt: "",
  fill: true,
  priority: true,
  sizes: "(max-aspect-ratio: 2000/1083) 185vh, 100vw",
} as const

/** Keep the faint stars intact by using the original night painting. */
export const NIGHT_PAINTING = {
  src: WORLD.src,
  alt: "",
  fill: true,
  priority: true,
  unoptimized: true,
} as const

/** Script-drawn layers use their original files in both scenes. */
export const SCENE_LAYERS = {
  light: [
    "/home/land-matte.webp",
    "/home/cloud-wisp.webp",
    "/home/cloud-tower.webp",
    "/home/cloud-puffs.webp",
    "/home/cloud-bank.webp",
    "/home/cloud-tower-dense.webp",
  ],
  dark: [MATTES, ...Object.values(SPRITES).map((sprite) => sprite.src)],
}
