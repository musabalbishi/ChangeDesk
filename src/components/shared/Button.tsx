import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  icon?: LucideIcon;
  variant?: "primary" | "quiet" | "outline";
  size?: "default" | "small";
};

export default function Button({
  children,
  className = "",
  icon: Icon,
  size = "default",
  type = "button",
  variant,
  ...props
}: ButtonProps) {
  const classes = ["button", variant, size === "small" ? "small" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...props}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}
