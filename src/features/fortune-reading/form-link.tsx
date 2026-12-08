import { Link } from "@void/react";
import type { ReactNode } from "react";
import { Button } from "@/shared/ui/button";

/** The page's one action: back to the form on the home page. */
export const FormLink = ({ children }: { readonly children: ReactNode }) => (
  <Button asChild size="lg">
    <Link href="/">{children}</Link>
  </Button>
);
