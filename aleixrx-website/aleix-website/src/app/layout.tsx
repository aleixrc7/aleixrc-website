import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/shared/lib/i18n/I18nProvider";
import { defaultLocale } from "@/shared/lib/i18n/dictionaries";
import { ThemeProvider } from "@/shared/lib/theme/ThemeProvider";
import { themeInitScript } from "@/shared/lib/theme/theme";
import { AppShell } from "@/shared/components/layout/AppShell";
import { navItems } from "@/shared/lib/data/nav";

export const metadata: Metadata = {
  title: {
    template: "%s | Aleix Rodriguez",
    default: "Aleix Rodriguez",
  },
  description: "Personal portfolio of Aleix Rodriguez.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={defaultLocale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <AppShell navItems={navItems}>{children}</AppShell>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
