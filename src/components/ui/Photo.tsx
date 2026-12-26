import Image from "next/image";

const OPTIMISABLE_HOSTS = ["pub-94e2565b8d2a461e9f8da907ffe28ff5.r2.dev", "res.cloudinary.com"];

function canOptimise(src: string) {
  if (src.startsWith("/")) return true;
  try {
    return OPTIMISABLE_HOSTS.includes(new URL(src).hostname);
  } catch {
    return false;
  }
}

/**
 * Fills its (positioned) parent. Photo URLs are editable in the
 * dashboard, and next/image throws on a host it doesn't know, so an
 * unfamiliar URL falls back to a plain <img> instead of breaking the page.
 */
export function Photo({
  src,
  alt,
  sizes,
  className = "",
  position = "center",
  eager = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  position?: string;
  eager?: boolean;
}) {
  if (!src) return null;
  const style = { objectPosition: position };
  if (!canOptimise(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} style={style} className={`absolute inset-0 h-full w-full object-cover ${className}`} />
    );
  }
  return (
    <Image src={src} alt={alt} fill sizes={sizes} preload={eager} style={style} className={`object-cover ${className}`} />
  );
}
