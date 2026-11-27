import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonStyles = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 px-5 text-label uppercase transition-colors duration-200",
  {
    variants: {
      tone: {
        solid: "bg-fg text-bg hover:bg-metal",
        quiet: "border border-line text-fg hover:border-fg",
        ink: "bg-ink text-paper hover:bg-fg hover:text-bg",
        inkQuiet: "border border-ink/20 text-ink hover:border-ink",
      },
    },
    defaultVariants: { tone: "quiet" },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonStyles> & { asChild?: boolean };

export function Button({ className, tone, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonStyles({ tone }), className)} {...props} />;
}
