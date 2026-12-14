interface SkillBarProps {
  name: string;
  level: number;
}

export function SkillBar({ name, level }: SkillBarProps) {
  return (
    <div>
      <div className="d-flex justify-content-between mb-1">
        <span className="fw-semibold">{name}</span>
        <span className="text-body-secondary small">{level} / 100</span>
      </div>
      <div
        className="skill-bar"
        role="progressbar"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
      >
        <div className="skill-bar__fill" style={{ width: `${level}%` }} />
      </div>
    </div>
  );
}
