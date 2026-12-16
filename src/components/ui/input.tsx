import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-base text-[#0A0A0A] shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-bold file:text-[#0A0A0A] placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:border-[#DC2626] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-80 md:text-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
