import type { ImageMetadata } from "astro";
import en from "../assets/share/en.png";
import es from "../assets/share/es.png";
import type { Locale } from ".";

/** Imagen de la home al compartirla, con el titular de cada idioma. */
export const shareImages: Record<Locale, ImageMetadata> = { en, es };
