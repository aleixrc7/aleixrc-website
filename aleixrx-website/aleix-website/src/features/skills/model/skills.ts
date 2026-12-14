import type { DictionaryKey } from "@/shared/lib/i18n/dictionaries";

export type SkillLabel = { name: string } | { nameKey: DictionaryKey };

type RatedSkill = SkillLabel & {
  id: string;
  level: number;
};

type TagSkill = SkillLabel & {
  id: string;
};

interface SkillGroupBase {
  id: string;
  titleKey: DictionaryKey;
}

interface RatedSkillGroup extends SkillGroupBase {
  kind: "rated";
  items: readonly RatedSkill[];
}

interface TagSkillGroup extends SkillGroupBase {
  kind: "tags";
  items: readonly TagSkill[];
}

type SkillGroup = RatedSkillGroup | TagSkillGroup;

export const skillGroups: readonly SkillGroup[] = [
  {
    id: "spoken-languages",
    titleKey: "skills.category.spokenLanguages",
    kind: "rated",
    items: [
      { id: "spanish", nameKey: "language.spanish", level: 100 },
      { id: "english", nameKey: "language.english", level: 80 },
    ],
  },
  {
    id: "programming-languages",
    titleKey: "skills.category.programmingLanguages",
    kind: "rated",
    items: [
      { id: "javascript", name: "JavaScript", level: 88 },
      { id: "php", name: "PHP", level: 60 },
      { id: "java", name: "Java", level: 50 },
      { id: "csharp", name: "C#", level: 40 },
    ],
  },
  {
    id: "frameworks",
    titleKey: "skills.category.frameworks",
    kind: "rated",
    items: [
      { id: "angular", name: "Angular", level: 80 },
      { id: "node", name: "Node.js", level: 65 },
      { id: "godot", name: "Godot Engine", level: 25 },
    ],
  },
  {
    id: "architecture",
    titleKey: "skills.category.architecture",
    kind: "tags",
    items: [
      { id: "software-architecture", nameKey: "skills.item.softwareArchitecture" },
      { id: "clean-code-solid", nameKey: "skills.item.cleanCodeSolid" },
      { id: "design-patterns", nameKey: "skills.item.designPatterns" },
      { id: "ddd", name: "Domain-Driven Design (DDD)" },
      { id: "tdd", name: "Test-Driven Development (TDD)" },
      { id: "sdd", name: "Spec-Driven Development (SDD)" },
    ],
  },
  {
    id: "ai",
    titleKey: "skills.category.ai",
    kind: "tags",
    items: [
      { id: "ai-agents", nameKey: "skills.item.aiAgents" },
      { id: "mcp", name: "Model Context Protocol (MCP)" },
      { id: "agentic-patterns", nameKey: "skills.item.agenticPatterns" },
      { id: "context-prompt-engineering", nameKey: "skills.item.contextPromptEngineering" },
      { id: "llm-security", nameKey: "skills.item.llmSecurity" },
    ],
  },
  {
    id: "devops",
    titleKey: "skills.category.devops",
    kind: "tags",
    items: [
      { id: "docker", name: "Docker / Docker Compose" },
      { id: "linux-admin", nameKey: "skills.item.linuxAdmin" },
      { id: "self-hosting", name: "Self-hosting / Homelab" },
      { id: "nextcloud", name: "Nextcloud" },
      { id: "wireguard", name: "VPN (WireGuard)" },
      { id: "networking", nameKey: "skills.item.networking" },
    ],
  },
  {
    id: "tooling",
    titleKey: "skills.category.tooling",
    kind: "tags",
    items: [
      { id: "mysql-mariadb", name: "MySQL / MariaDB" },
      { id: "git", name: "Git" },
      { id: "cmake", name: "CMake" },
      { id: "maven", name: "Maven" },
    ],
  },
];
