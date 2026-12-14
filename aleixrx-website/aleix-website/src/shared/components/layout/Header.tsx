import Image from "next/image";
import { profile } from "@/shared/lib/data/profile";
import { LanguageSwitcher } from "@/shared/components/i18n/LanguageSwitcher";
import { ThemeToggle } from "@/shared/components/theme/ThemeToggle";

export function Header() {
  return (
    <header className="app-shell__header px-4 d-flex align-items-center justify-content-between">
      <div className="d-flex align-items-center gap-3">
        <Image
          src={profile.avatarSrc}
          alt={profile.fullName}
          width={80}
          height={80}
          className="app-avatar"
          loading="eager"
        />
      </div>
      <div className="d-flex align-items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
