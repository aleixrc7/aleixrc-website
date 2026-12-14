export type Theme = "light" | "dark";

export const defaultTheme: Theme = "light";

export const themeStorageKey = "app.theme";

export function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark";
}

export const themeInitScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}d.setAttribute("data-bs-theme",t);}catch(e){d.setAttribute("data-bs-theme",${JSON.stringify(defaultTheme)});}})();`;
