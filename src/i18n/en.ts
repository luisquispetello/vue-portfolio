interface Value {
  text: string;
  /** Idioma del texto, solo si no es el de la página. */
  lang?: "en" | "es";
}

const values: Value[] = [
  { text: "Clarity" },
  { text: "Systems" },
  { text: "Craft" },
];

export const en = {
  siteTitle: "Luis Quispe Tello | Portfolio",
  siteDescription:
    "Portfolio of Luis Quispe Tello, a product designer in Pamplona focused on design systems.",
  name: "Luis Quispe Tello",
  jobTitle: "Designer",
  skipToContent: "Skip to content",
  menu: "Menu",
  sectionsLabel: "Sections",
  languageLabel: "Language",
  sections: {
    home: "Home",
    work: "Work",
    values: "Values",
    about: "About me",
    contact: "Contact",
  },
  hero: {
    title:
      "Hello there, I’m a designer who cares about making beautiful things that help people.",
    status: "Status",
    meta: [
      { label: "Role", value: "Product Designer" },
      { label: "Focus", value: "Design Systems" },
      { label: "Location", value: "Pamplona" },
      { label: "Currently", value: "Designing AI tools" },
    ],
  },
  work: {
    role: "Role",
    date: "Date",
    description: "Description",
    viewProject: "View project",
    overview: "Overview",
    problem: "Problem",
    decision: "Decision",
    result: "Result",
    next: "Next project",
  },
  values: {
    words: values,
    text: "These are my core design values, and I strive to imbue them in all of the work I do. I’ve always been making things and inventing ways to improve my surroundings. Solving a tangible need with a beautiful solution is a practice I love and resides in my core. Collaborating with a team to create a far better outcome than otherwise possible alone gives me energy. I like thinking big, working fast, yet carefully, holistically, long-term, sustainably, cross-functionally, zooming out on company strategy, and zooming in on details. I’m always improving, growing, and executing to the highest standard possible. All while achieving a larger mission, connecting my work to something deeper, tethered to improving the world, leaving it better than when I began.",
  },
  about: {
    text: "I have a background in bespoke tailoring. I worked for two years as an apprentice in Madrid, where I learned meticulous craftsmanship and how to adapt quickly. In my free time I train weightlifting and research my family’s genealogy.",
  },
  contact: {
    title: "Currently working at WellDone",
    email: "email",
    closing: "Say hello!",
    portraitAlt: "Luis sewing a garment by hand in a tailor’s workshop.",
  },
};

/** Las claves del inglés mandan: si falta o sobra una en otro idioma, `astro check` falla. */
export type Dictionary = typeof en;
