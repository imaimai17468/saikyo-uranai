import { Link } from "@void/react";
import { ModeToggle } from "@/features/theme-toggle/mode-toggle.tsx";

export const Header = () => (
  <header className="bg-background">
    <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-6 py-4">
      <Link
        href="/"
        className="-mx-2 inline-flex min-h-11 min-w-0 items-center truncate rounded-sm px-2 font-display text-base tracking-widest focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        いまいまい占い
      </Link>
      <div className="flex shrink-0 items-center gap-3">
        <ModeToggle />
      </div>
    </div>
  </header>
);
