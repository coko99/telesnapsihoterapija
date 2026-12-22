import type { ReactNode } from "react";

export function GlassNavigation({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`glass-surface ${className}`}>{children}</div>;
}

export function GlassPanel({
  children,
  className = "",
  onPhoto = false,
}: {
  children: ReactNode;
  className?: string;
  onPhoto?: boolean;
}) {
  return <div className={`${onPhoto ? "glass-on-photo" : "glass-surface"} ${className}`}>{children}</div>;
}

export function GlassCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass-surface p-4 sm:p-5 ${className}`}>{children}</div>;
}

export function GlassButton({
  href,
  children,
  variant = "solid",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline";
  className?: string;
}) {
  const look =
    variant === "solid"
      ? "bg-[#2f4a38] text-[#f6f1e8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#243c2d]"
      : "glass-surface text-[#241f1c] hover:bg-white/70";
  return (
    <a href={href} className={`inline-flex min-h-11 items-center rounded-full px-5 text-sm transition-colors duration-300 ${look} ${className}`}>
      {children}
    </a>
  );
}

export function SectionHeading({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-heading text-balance text-[clamp(1.85rem,1.3rem+1.6vw,3rem)] leading-tight ${className}`}>{children}</h2>;
}

export function AnimatedImage({
  src,
  alt,
  className = "",
  position = "",
}: {
  src: string;
  alt: string;
  className?: string;
  position?: string;
}) {
  return (
    <div className={`motion-frame ${className}`}>
      <img src={src} alt={alt} className={`motion-photo ${position}`} />
    </div>
  );
}
