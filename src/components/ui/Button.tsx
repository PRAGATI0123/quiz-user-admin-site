type Variant = "primary" | "secondary" | "danger";
type Size = "sm" | "md";

const variants: Record<Variant, string> = {
  primary: "bg-primary-700 text-white shadow-md shadow-primary-700/25 hover:bg-primary-800 focus-visible:outline-primary-700",
  secondary:
    "border border-primary-200 bg-white text-primary-800 hover:border-accent-300 hover:bg-accent-50 focus-visible:outline-primary-400",
  danger: "bg-danger-600 text-white shadow-md shadow-danger-600/25 hover:bg-danger-700 focus-visible:outline-danger-600",
};

const sizes: Record<Size, string> = {
  sm: "px-3.5 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
};

/** Button styles, also usable on <Link> elements. */
export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${extra}`;
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className = "",
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={buttonClasses(variant, size, `${fullWidth ? "w-full" : ""} ${className}`)}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
