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
        "Designed and built the landing, pricing, agents and integrations pages, and the blog covers",
        "Redesigned the app shell, dashboard, settings, app and server pages, and the AI agent chat",
        "Built the settings component kit and Ladle stories the rest of the app reuses",
        "Added one-click templates (Gitea, ntfy, Stirling PDF, vLLM and more) and the Vultr provider",
        "1,000+ commits to the product since June 2025, plus UI/UX testing and code review",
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
  /** `icon` is a Simple Icons key; entries without one are plain text. */
  skills: [
    { label: "Design", items: [{ name: "Figma", icon: "figma" }, { name: "UI/UX" }, { name: "Design systems" }] },
    {
      label: "Code",
      items: [
        { name: "TypeScript", icon: "typescript" }, { name: "React", icon: "react" }, { name: "Next.js", icon: "nextdotjs" },
        { name: "Node", icon: "nodedotjs" }, { name: "Bun", icon: "bun" }, { name: "Rust", icon: "rust" },
        { name: "Go", icon: "go" }, { name: "Swift", icon: "swift" }, { name: "Python", icon: "python" },
      ],
    },
    { label: "Tools", items: [{ name: "Git", icon: "git" }, { name: "Linux", icon: "linux" }, { name: "Docker", icon: "docker" }, { name: "Bash", icon: "gnubash" }] },
    { label: "Languages", items: [{ name: "Russian (native)" }, { name: "English (C1)" }, { name: "Finnish (C1)" }] },
    { label: "Certificates", items: [{ name: "Electrical safety" }, { name: "Occupational safety" }, { name: "Fire safety" }, { name: "First aid" }] },
  ] as { label: string; items: { name: string; icon?: string }[] }[],

};
