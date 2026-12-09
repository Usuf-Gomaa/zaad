export const moduleIds = [
  "planner",
  "personal_duas",
  "umrah",
  "tools",
  "quran",
  "adhkar",
  "dua",
  "ruqyah",
  "prayer",
  "fasting",
  "hajj",
] as const;
export type ModuleId = (typeof moduleIds)[number];
export type ModuleAvailability = "available" | "tracking_only" | "planned";
export type ModuleDescriptor = Readonly<{
  id: ModuleId;
  path: string;
  titleKey: string;
  descriptionKey: string;
  availability: ModuleAvailability;
  milestone: string;
  parent?: ModuleId;
}>;
export const modules: readonly ModuleDescriptor[] = [
  {
    id: "planner",
    path: "/",
    titleKey: "module.planner",
    descriptionKey: "module.planner.description",
    availability: "available",
    milestone: "M01",
  },
  {
    id: "personal_duas",
    path: "/duas",
    titleKey: "module.personal_duas",
    descriptionKey: "module.personal_duas.description",
    availability: "available",
    milestone: "M01",
  },
  {
    id: "umrah",
    path: "/umrah",
    titleKey: "module.umrah",
    descriptionKey: "module.umrah.description",
    availability: "tracking_only",
    milestone: "M02",
  },
  {
    id: "tools",
    path: "/more",
    titleKey: "module.tools",
    descriptionKey: "module.tools.description",
    availability: "available",
    milestone: "M01",
  },
  {
    id: "quran",
    path: "/quran",
    titleKey: "module.quran",
    descriptionKey: "module.quran.description",
    availability: "planned",
    milestone: "M05",
  },
  {
    id: "adhkar",
    path: "/adhkar",
    titleKey: "module.adhkar",
    descriptionKey: "module.adhkar.description",
    availability: "planned",
    milestone: "M06",
  },
  {
    id: "dua",
    path: "/dua-library",
    titleKey: "module.dua",
    descriptionKey: "module.dua.description",
    availability: "planned",
    milestone: "M06",
  },
  {
    id: "ruqyah",
    path: "/dua-library/ruqyah",
    titleKey: "module.ruqyah",
    descriptionKey: "module.ruqyah.description",
    availability: "planned",
    milestone: "M06",
    parent: "dua",
  },
  {
    id: "prayer",
    path: "/prayer-times",
    titleKey: "module.prayer",
    descriptionKey: "module.prayer.description",
    availability: "planned",
    milestone: "M07",
  },
  {
    id: "fasting",
    path: "/fasting",
    titleKey: "module.fasting",
    descriptionKey: "module.fasting.description",
    availability: "planned",
    milestone: "M07",
  },
  {
    id: "hajj",
    path: "/hajj",
    titleKey: "module.hajj",
    descriptionKey: "module.hajj.description",
    availability: "planned",
    milestone: "M08",
  },
];
export function isModuleId(value: unknown): value is ModuleId {
  return (
    typeof value === "string" &&
    (moduleIds as readonly string[]).includes(value)
  );
}
export function getModule(id: ModuleId) {
  return modules.find((module) => module.id === id)!;
}
