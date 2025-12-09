import type * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<input
			type={type}
			data-slot="input"
			className={cn(
				"flex h-12 w-full min-w-0 rounded-md border-0 px-3 py-1 text-base shadow-xs outline-none ring-1 ring-white/10 transition-all duration-200 selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-medium file:text-foreground file:text-sm disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
				"bg-slate-800/50 text-purple-50 placeholder:text-purple-300/40",
				"focus-visible:ring-2 focus-visible:ring-purple-400/50",
				"aria-invalid:border-0 aria-invalid:ring-2 aria-invalid:ring-destructive/50",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
