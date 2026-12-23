import type { ImgHTMLAttributes } from "react";

// Workers serves pre-sized archive assets directly. Private and blob images must
// remain in the browser's origin; a Next image proxy would change that contract.
export default function NativeImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  // eslint-disable-next-line @next/next/no-img-element -- Intentional native image adapter; callers supply sizes/loading.
  return <img {...props} alt={props.alt ?? ""} />;
}
