import { getCollection, type CollectionEntry } from "astro:content";
import { dictionaries, type Locale } from "../i18n";

type WorkEntry = CollectionEntry<"work">;
type PublicData = Extract<WorkEntry["data"], { confidential: false }>;

export interface Work<Data = WorkEntry["data"]> {
  slug: string;
  entry: WorkEntry;
  data: Data;
}

/** Ruta de un caso sin el idioma, para `getRelativeLocaleUrl()`. */
export const workPath = (slug: string) => `work/${slug}`;

/** Proyectos de un idioma, en orden. Falla si a alguno le falta una traducción. */
export async function getWork(lang: Locale): Promise<Work[]> {
  const entries = await getCollection("work", ({ data }) => !data.draft);
  const ids = new Set(entries.map(({ id }) => id));

  for (const { id } of entries) {
    const slug = id.split("/")[0];
    for (const locale of Object.keys(dictionaries)) {
      if (!ids.has(`${slug}/${locale}`)) {
        throw new Error(`Falta src/content/work/${slug}/${locale}.mdx`);
      }
    }
  }

  return entries
    .filter(({ id }) => id.endsWith(`/${lang}`))
    .map((entry) => ({
      slug: entry.id.slice(0, -lang.length - 1),
      entry,
      data: entry.data,
    }))
    .sort((a, b) => a.data.order - b.data.order);
}

const isPublic = (work: Work): work is Work<PublicData> =>
  !work.data.confidential;

/** Rutas de los casos con página propia, cada uno con el siguiente. */
export async function getWorkPaths(lang: Locale) {
  const works = (await getWork(lang)).filter(isPublic);
  return works.map((work, index) => ({
    params: { slug: work.slug },
    props: { work, next: works[(index + 1) % works.length] ?? work },
  }));
}
