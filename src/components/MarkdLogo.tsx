type MarkdLogoVariant = "accent" | "white" | "black";
type MarkdLogoSize = "sm" | "md" | "lg";

const SRC: Record<MarkdLogoVariant, string> = {
  accent: "/branding/markd-logo-accent.png",
  white: "/branding/markd-logo-white.png",
  black: "/branding/markd-logo-black.png",
};

const SIZE_CLASS: Record<MarkdLogoSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

type MarkdLogoProps = {
  variant?: MarkdLogoVariant;
  size?: MarkdLogoSize;
  className?: string;
};

export function MarkdLogo({
  variant = "accent",
  size = "md",
  className = "",
}: MarkdLogoProps) {
  return (
    <img
      src={SRC[variant]}
      alt="Markd"
      className={`${SIZE_CLASS[size]} shrink-0 object-contain ${className}`.trim()}
      draggable={false}
    />
  );
}
