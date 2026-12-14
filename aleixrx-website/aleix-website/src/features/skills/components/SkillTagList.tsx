interface SkillTag {
  id: string;
  name: string;
}

interface SkillTagListProps {
  tags: readonly SkillTag[];
}

export function SkillTagList({ tags }: SkillTagListProps) {
  return (
    <ul className="list-unstyled d-flex flex-wrap gap-2 m-0">
      {tags.map((tag) => (
        <li key={tag.id}>
          <span className="badge rounded-pill skill-tag">{tag.name}</span>
        </li>
      ))}
    </ul>
  );
}
