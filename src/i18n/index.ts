import { en, type Dictionary } from "./en";
import { es } from "./es";

export type Locale = "en" | "es";

export const dictionaries: Record<Locale, Dictionary> = { en, es };

/** Nombre de cada idioma, escrito en ese idioma. */
export const localeNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
};
