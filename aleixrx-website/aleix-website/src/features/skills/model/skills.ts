import type { DictionaryKey } from "@/shared/lib/i18n/dictionaries";

export type SkillCategory = "it" | "language" | "other";

interface SkillBase {
  id: string;
  level: number;
  category: SkillCategory;
}

type Skill = SkillBase & ({ name: string } | { nameKey: DictionaryKey });

interface SkillGroup {
  category: SkillCategory;
  items: Skill[];
}

export const skills: readonly Skill[] = [
  { id: "javascript", name: "JavaScript", level: 88, category: "it" },
  { id: "angular", name: "Angular", level: 72, category: "it" },
  { id: "node", name: "Node.js", level: 80, category: "it" },
  { id: "php", name: "PHP", level: 60, category: "it" },
  { id: "spanish", nameKey: "language.spanish", level: 100, category: "language" },
  { id: "english", nameKey: "language.english", level: 80, category: "language" },
  { id: "godot", name: "Godot Engine", level: 50, category: "other" },
  { id: "unreal", name: "Unreal Engine", level: 40, category: "other" },
];

const skillCategoryOrder: readonly SkillCategory[] = ["it", "language", "other"];

export function groupSkillsByCategory(source: readonly Skill[]): SkillGroup[] {
  return skillCategoryOrder
    .map((category) => ({
      category,
      items: source.filter((skill) => skill.category === category),
    }))
    .filter((group) => group.items.length > 0);
}
