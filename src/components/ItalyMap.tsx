import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { University } from "@/data/universities";

declare global {
  interface Window { __initStudyMap?: () => void; google?: any }
}

let loading: Promise<void> | null = null;
function loadMaps() {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve) => {
    window.__initStudyMap = () => resolve();
    const key = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"];
    const ch = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"];
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=__initStudyMap&channel=${ch}`;
    s.async = true;
    document.head.appendChild(s);
  });
  return loading;
}

export function ItalyMap({ items, height = 560 }: { items: University[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    let markers: any[] = [];
    let cancelled = false;
    loadMaps().then(() => {
      if (cancelled || !ref.current) return;
      const g = window.google.maps;
      const map = new g.Map(ref.current, {
        center: items.length === 1 && items[0] ? { lat: items[0].lat, lng: items[0].lng } : { lat: 42.3, lng: 12.6 },
        zoom: items.length === 1 ? 12 : 6,
        clickableIcons: false,
        mapTypeControl: false,
        streetViewControl: false,
      });
      const info = new g.InfoWindow();
      markers = items.map((u) => {
        const m = new g.Marker({ position: { lat: u.lat, lng: u.lng }, map, title: u.name });
        m.addListener("click", () => {
          const div = document.createElement("div");
          div.style.cssText = "font-family:Manrope,sans-serif;max-width:220px";
          const b = document.createElement("strong"); b.textContent = u.name;
          const p = document.createElement("p"); p.textContent = `${u.city}, ${u.region}`; p.style.margin = "4px 0";
          const a = document.createElement("button"); a.textContent = "View university →";
          a.style.cssText = "color:#b5532f;font-weight:600;background:none;border:0;padding:0;cursor:pointer";
          a.onclick = () => navigate({ to: "/universities/$slug", params: { slug: u.slug } });
          div.append(b, p, a);
          info.setContent(div);
          info.open({ map, anchor: m });
        });
        return m;
      });
    });
    return () => { cancelled = true; markers.forEach((m) => m.setMap(null)); };
  }, [items, navigate]);
  return <div ref={ref} style={{ height }} className="w-full overflow-hidden rounded-2xl border bg-muted" />;
}
