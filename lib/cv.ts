/* The CV, as data. Facts come from the February 2026 CV and LinkedIn; nothing
   here is inferred. The page at /cv renders it and prints to A4. */

export type CvEntry = { org: string; role: string; dates: string; place?: string; points?: string[] };

export const cv = {
  name: "Egor Gaynutdinov",
  headline: "Product designer at DollarDeploy, studying electricity and automation in Helsinki.",
  contact: [
    { label: "Email", value: "contact@zeriax.com", href: "mailto:contact@zeriax.com" },
    { label: "Site", value: "zeriax.com", href: "https://zeriax.com" },
    { label: "LinkedIn", value: "egor-gaynutdinov", href: "https://www.linkedin.com/in/egor-gaynutdinov/" },
    { label: "GitHub", value: "zeriaxdev", href: "https://github.com/zeriaxdev" },
  ],
  experience: [
    {
      org: "DollarDeploy (Wizecore Oy)",
      role: "Junior product designer, customer solutions intern",
      dates: "Mar 2025 – now",
      place: "Part-time, hybrid",
      points: [
        "Redesigned the landing page (live since autumn 2026) and the pricing page",
        "Redesigned the app shell, settings and the AI agent inside the product",
        "Build the one-click templates for running AI and open-source apps",
        "Ongoing UI/UX testing and code review",
      ],
    },
    {
      org: "Vexatec Oy",
      role: "Electricity and automation trainee",
      dates: "Jan – Mar 2026",
      place: "Espoo",
      points: ["Electrical, fire alarm and lighting systems in HOAS and other buildings"],
    },
    { org: "K-Supermarket, Kesko", role: "Shelf stacker (TET)", dates: "Sep – Oct 2023", place: "Helsinki" },
    {
      org: "Startup100",
      role: "Database and office management, internship",
      dates: "Jun – Aug 2022",
      place: "Helsinki",
      points: ["Kept startup profiles in the Startup100 database accurate; office tasks"],
    },
  ] satisfies CvEntry[],
  education: [
    {
      org: "Omnia",
      role: "Vocational qualification in electrical engineering and automation, with upper secondary studies (double degree)",
      dates: "Aug 2024 – May 2027",
    },
    { org: "Maunulan yhteiskoulu", role: "Lower secondary, mathematics-oriented", dates: "Aug 2021 – Jun 2024" },
  ] satisfies CvEntry[],
  skills: [
    { label: "Design", value: "Figma, UI/UX, design systems" },
    { label: "Code", value: "TypeScript, React, Next.js, Node and Bun; also Rust, Go, Swift, Python" },
    { label: "Tools", value: "Git, Linux, Docker, Bash" },
    { label: "Languages", value: "Russian (native), English (C1), Finnish (C1)" },
    { label: "Certificates", value: "Electrical safety, occupational safety, fire safety, first aid" },
  ],
};
