import Image from "next/image";

type Props = {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * Cover art with a fallback. Remote images go through the Next.js optimizer
 * (resized, WebP/AVIF); the local SVGs used by the demo data are served as-is.
 */
export function GameImage({ src, alt, sizes, priority, className = "" }: Props) {
  if (!src) {
    return (
      <div aria-hidden className={`absolute inset-0 bg-gradient-to-br from-surface-2 via-surface to-bg ${className}`} />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={src.startsWith("/demo/")}
      className={`object-cover ${className}`}
    />
  );
}
