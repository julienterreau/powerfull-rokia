"use client";

import { useEffect, useRef } from "react";

const MAP_SRC =
  "https://mapmyvisitors.com/map.js?cl=ffffff&w=a&t=n&d=Hun6WGlBR2sVsl5zCt_V5EANwU1n-u-i-4xBr0prahE";

export function VisitorMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || document.getElementById("mapmyvisitors")) return;
    const script = document.createElement("script");
    script.id = "mapmyvisitors";
    script.type = "text/javascript";
    script.src = MAP_SRC;
    host.appendChild(script);
  }, []);

  return (
    <section className="visitor-map" aria-label="Carte des visiteurs">
      <div className="c" ref={ref} />
    </section>
  );
}
