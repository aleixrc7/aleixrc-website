export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

const en = {
  "nav.label": "Main navigation",
  "nav.dashboard": "About me",
  "nav.skills": "Skills",
  "nav.projects": "Projects",
  "dashboard.aboutTitle": "About me",
  "dashboard.description":
    "I have always been passionate about the IT world. In recent years, I have been primarily focused on software development, striving to implement technological solutions. I dedicate part of my time to deepening my knowledge of software architecture and best practices, applying Clean Code principles, design patterns, and methodologies such as Domain-Driven Design (DDD) and Test-Driven Development (TDD). \n\n With the latest advancements, I believe we should no longer specialize in a single technology stack but instead be capable of adapting quickly to different technologies. For this reason, I am currently immersed in AI development, using and creating agents, MCP protocols, token usage optimization, and more. My goal is to fully understand the context, make the most of these tools, and at the same time avoid bad practices and potential vulnerabilities. \n\n Additionally, I have a strong interest in DevOps and homelabbing. On a Debian mini PC, I maintain my own containerized services, such as Nextcloud and a VPN server to securely access my network from outside. I have also deployed private game servers (AzerothCore and L2J), building them from source and configuring their databases. I enjoy understanding the entire lifecycle, from code to infrastructure.",
  "skills.title": "Skills",
  "skills.category.programmingLanguages": "Programming languages",
  "skills.category.frameworks": "Frameworks & runtimes",
  "skills.category.architecture": "Software development & architecture",
  "skills.category.ai": "AI-assisted development",
  "skills.category.devops": "DevOps & infrastructure",
  "skills.category.tooling": "Databases & tooling",
  "skills.category.spokenLanguages": "Spoken languages",
  "skills.item.softwareArchitecture": "Software architecture",
  "skills.item.cleanCodeSolid": "Clean Code / SOLID principles",
  "skills.item.designPatterns": "Design patterns",
  "skills.item.aiAgents": "AI agents",
  "skills.item.agenticPatterns": "Agentic patterns",
  "skills.item.contextPromptEngineering": "Context & prompt engineering",
  "skills.item.llmSecurity": "LLM application security (prompt injection, tool permissions)",
  "skills.item.linuxAdmin": "Linux system administration (Debian)",
  "skills.item.networking": "Networking: NAT, port forwarding, dynamic DNS, firewall",
  "projects.title": "Projects",
  "projects.empty": "Projects coming soon.",
  "theme.toggleToDark": "Switch to dark mode",
  "theme.toggleToLight": "Switch to light mode",
  "theme.dark": "Dark",
  "theme.light": "Light",
  "language.select": "Select language",
  "language.english": "English",
  "language.spanish": "Spanish",
  "footer.rights": "All rights reserved.",
} as const;

const es: Record<keyof typeof en, string> = {
  "nav.label": "Navegación principal",
  "nav.dashboard": "Sobre mí",
  "nav.skills": "Habilidades",
  "nav.projects": "Proyectos",
  "dashboard.aboutTitle": "Sobre mí",
  "dashboard.description":
    "Siempre he sido un apasionado del mundo IT, estos últimos años he estado inmerso principalmente en desarrollo, tratando de implementar soluciones tecnológicas, dedico parte de mi tiempo a profundizar en arquitectura de software y buenas prácticas tratando de aplicar principios de Clean Code, patrones de diseño y técnicas como Domain-Driven Design (DDD) y Test-Driven Development (TDD). \n\n Con los últimos avances, considero que ya no debemos especializarnos en un único stack tecnológico, sino ser capaces de adaptarnos rápido a distintas tecnologías. Por ello, actualmente estoy inmerso en desarrollo con IA, utilizando y creando agentes, protocolos MCP, optimización en el uso de tokens, etc. Buscando comprender bien el contexto, aprovechar al máximo estas herramientas y, al mismo tiempo, evitar malas prácticas y posibles vulnerabilidades. \n\n Además, tengo un marcado interés por el mundo DevOps y el homelab. En un mini PC con Debian mantengo mis propios servicios dockerizados, como Nextcloud y un servidor VPN para acceder de forma segura a mi red desde fuera. También he desplegado servidores de juegos privados (AzerothCore y L2J), compilándolos desde el código fuente y configurando sus bases de datos. Me gusta entender todo el ciclo, desde el código hasta la infraestructura.",
  "skills.title": "Habilidades",
  "skills.category.programmingLanguages": "Lenguajes de programación",
  "skills.category.frameworks": "Frameworks y entornos de ejecución",
  "skills.category.architecture": "Desarrollo y arquitectura de software",
  "skills.category.ai": "Desarrollo asistido por IA",
  "skills.category.devops": "DevOps e infraestructura",
  "skills.category.tooling": "Bases de datos y herramientas",
  "skills.category.spokenLanguages": "Idiomas",
  "skills.item.softwareArchitecture": "Arquitectura de software",
  "skills.item.cleanCodeSolid": "Clean Code / principios SOLID",
  "skills.item.designPatterns": "Patrones de diseño",
  "skills.item.aiAgents": "Agentes de IA",
  "skills.item.agenticPatterns": "Patrones agénticos",
  "skills.item.contextPromptEngineering": "Ingeniería de contexto y de prompts",
  "skills.item.llmSecurity": "Seguridad en aplicaciones LLM (prompt injection, permisos de herramientas)",
  "skills.item.linuxAdmin": "Administración de sistemas Linux (Debian)",
  "skills.item.networking": "Redes: NAT, redirección de puertos, DNS dinámico, firewall",
  "projects.title": "Proyectos",
  "projects.empty": "Proyectos próximamente.",
  "theme.toggleToDark": "Cambiar a modo oscuro",
  "theme.toggleToLight": "Cambiar a modo claro",
  "theme.dark": "Oscuro",
  "theme.light": "Claro",
  "language.select": "Seleccionar idioma",
  "language.english": "Inglés",
  "language.spanish": "Español",
  "footer.rights": "Todos los derechos reservados.",
};

export type DictionaryKey = keyof typeof en;

export const dictionaries: Record<Locale, Record<DictionaryKey, string>> = {
  en,
  es,
};
