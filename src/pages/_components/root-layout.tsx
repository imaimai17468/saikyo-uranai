import type { ReactNode } from "react";
import { Toaster } from "@/shared/ui/sonner";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { Header } from "./header.tsx";
import { ThemeProvider } from "./theme-provider.tsx";
import "@/styles.css";

if (import.meta.env.DEV && !import.meta.env.SSR) {
  void import("react-grab");
}

export const RootLayout = ({ children }: { readonly children: ReactNode }) => (
  <ThemeProvider
    attribute="class"
    defaultTheme="light"
    enableSystem={false}
    disableTransitionOnChange
  >
    <TooltipProvider>
      <div className="flex min-h-dvh flex-col gap-6 antialiased sm:gap-10">
        <Header />
        <main className="flex w-full flex-1 justify-center px-4 sm:px-6">
          <div className="container">{children}</div>
        </main>
      </div>
      <Toaster richColors position="top-center" />
    </TooltipProvider>
  </ThemeProvider>
);
