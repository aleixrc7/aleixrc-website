import { SkillBar } from "./SkillBar";

interface RatedSkillItem {
  id: string;
  name: string;
  level: number;
}

interface SkillBarListProps {
  skills: readonly RatedSkillItem[];
}

export function SkillBarList({ skills }: SkillBarListProps) {
  return (
    <ul className="list-unstyled row row-cols-1 row-cols-xl-2 gx-5 gy-4 mb-0">
      {skills.map((skill) => (
        <li key={skill.id} className="col">
          <SkillBar name={skill.name} level={skill.level} />
        </li>
      ))}
    </ul>
  );
}
