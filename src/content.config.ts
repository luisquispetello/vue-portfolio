import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const work = defineCollection({
  loader: glob({ pattern: "*/{en,es}.mdx", base: "./src/content/work" }),
  schema: ({ image }) => {
    const common = z.object({
      title: z.string().min(1),
      summary: z.string().min(1),
      role: z.string().min(1),
      /** Año. `null` si todavía no se conoce; hay que escribirlo a propósito. */
      date: z.number().int().nullable(),
      order: z.number().int(),
      draft: z.boolean(),
    });

    return z.discriminatedUnion("confidential", [
      // Sale en la home sin enlace ni imagen, y no tiene página.
      common.extend({ confidential: z.literal(true) }).strict(),
      common
        .extend({
          confidential: z.literal(false),
          cover: image(),
          coverAlt: z.string().min(1),
          problem: z.string().min(1),
          decision: z.string().min(1),
          result: z.string().min(1),
        })
        .strict(),
    ]);
  },
});

export const collections = { work };
