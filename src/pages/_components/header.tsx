import { ModeToggle } from "@/features/theme-toggle/mode-toggle.tsx";

// Each page names the site in its own heading or sheet, so the header holds
// the theme toggle alone.
export const Header = () => (
  <header className="bg-background">
    <div className="mx-auto flex max-w-2xl items-center justify-end gap-3 px-6 py-4">
      <ModeToggle />
    </div>
  </header>
);
