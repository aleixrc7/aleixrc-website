"use client";

import { useI18n } from "@/shared/lib/i18n/I18nProvider";
import { skillGroups, type SkillLabel } from "../model/skills";
import { SkillBarList } from "./SkillBarList";
import { SkillTagList } from "./SkillTagList";

export function SkillsView() {
  const { t } = useI18n();
  const labelOf = (skill: SkillLabel) => ("nameKey" in skill ? t(skill.nameKey) : skill.name);

  return (
    <section className="container-fluid px-0">
      <header>
        <h1 className="mb-1">{t("skills.title")}</h1>
      </header>
      <div className="d-flex flex-column gap-5 mt-3">
        {skillGroups.map((group) => {
          const headingId = `skills-group-${group.id}`;

          return (
            <section key={group.id} aria-labelledby={headingId}>
              <h2 id={headingId} className="h5 mb-3">
                {t(group.titleKey)}
              </h2>
              {group.kind === "rated" ? (
                <SkillBarList
                  skills={group.items.map((skill) => ({
                    id: skill.id,
                    name: labelOf(skill),
                    level: skill.level,
                  }))}
                />
              ) : (
                <SkillTagList
                  tags={group.items.map((skill) => ({ id: skill.id, name: labelOf(skill) }))}
                />
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
