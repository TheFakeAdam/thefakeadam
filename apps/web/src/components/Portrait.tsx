import { useEffect, useRef, useState } from "react";
import { site } from "../site";

/** The approved B&W portrait, with a shimmering skeleton until the image has decoded. */
export function Portrait({ alt }: { alt: string }) {
  const img = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  // A cached image can finish loading before hydration, so `onLoad` alone would miss it.
  useEffect(() => {
    if (img.current?.complete) setReady(true);
  }, []);
  return (
    <figure className="portrait reveal" data-ready={ready || undefined}>
      <span className="sk portrait-sk" aria-hidden="true" />
      <img
        ref={img}
        src={site.portrait}
        width="1086"
        height="1448"
        loading="lazy"
        decoding="async"
        alt={alt}
        onLoad={() => setReady(true)}
      />
    </figure>
  );
}
