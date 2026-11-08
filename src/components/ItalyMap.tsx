import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { University } from "@/data/universities";

// Ensure Leaflet stylesheet is injected once
function ensureLeafletCss() {
  if (typeof document === "undefined") return;
  const id = "leaflet-css-cdn";
  if (!document.getElementById(id)) {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
  }
}

export function ItalyMap({ items, height = 560 }: { items: University[]; height?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    ensureLeafletCss();
    let mapInstance: any = null;
    let cancelled = false;

    // Dynamically import Leaflet so SSR doesn't fail
    import("leaflet")
      .then((L) => {
        try {
          if (cancelled || !containerRef.current) return;

          // Prevent re-initialization if container already has a map
          if ((containerRef.current as any)._leaflet_id) {
            return;
          }

          const isSingle = items.length === 1 && items[0];
          const initialCenter: [number, number] = isSingle
            ? [items[0].lat, items[0].lng]
            : [42.5, 12.5];
          const initialZoom = isSingle ? 12 : 6;

          const map = L.map(containerRef.current, {
            center: initialCenter,
            zoom: initialZoom,
            scrollWheelZoom: false,
          });
          mapInstance = map;

          // OpenStreetMap tiles
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
            maxZoom: 19,
          }).addTo(map);

          // Custom terracotta marker icon
          const customIcon = L.divIcon({
            className: "leaflet-university-marker",
            html: `
              <div style="
                position: relative;
                width: 30px;
                height: 30px;
                background: #b5532f;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                border: 2px solid #ffffff;
                box-shadow: 0 3px 8px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: transform 0.15s ease;
              ">
                <div style="
                  width: 10px;
                  height: 10px;
                  background: #ffffff;
                  border-radius: 50%;
                "></div>
              </div>
            `,
            iconSize: [30, 30],
            iconAnchor: [15, 30],
            popupAnchor: [0, -30],
          });

          const markerLayer = L.featureGroup();

          items.forEach((u) => {
            if (typeof u.lat !== "number" || typeof u.lng !== "number") return;
            const marker = L.marker([u.lat, u.lng], { icon: customIcon, title: u.name });

            const popupDiv = document.createElement("div");
            popupDiv.style.cssText = "font-family: 'Manrope', system-ui, sans-serif; padding: 4px; min-width: 190px;";

            const titleEl = document.createElement("strong");
            titleEl.style.cssText = "display: block; font-size: 14px; color: #1c1917; line-height: 1.3;";
            titleEl.textContent = u.name;

            const subtitleEl = document.createElement("p");
            subtitleEl.style.cssText = "margin: 4px 0 10px 0; font-size: 12px; color: #78716c;";
            subtitleEl.textContent = `${u.city}, ${u.region}`;

            const btn = document.createElement("button");
            btn.textContent = "View university →";
            btn.style.cssText = `
              display: inline-block;
              background-color: #b5532f;
              color: #ffffff;
              font-weight: 600;
              font-size: 12px;
              padding: 6px 14px;
              border-radius: 9999px;
              border: none;
              cursor: pointer;
              font-family: inherit;
            `;
            btn.onclick = () => {
              navigate({ to: "/universities/$slug", params: { slug: u.slug } });
            };

            popupDiv.append(titleEl, subtitleEl, btn);
            marker.bindPopup(popupDiv);
            marker.addTo(markerLayer);
          });

          markerLayer.addTo(map);

          // Fit bounds if filtered to multiple universities
          if (!isSingle && items.length > 0) {
            try {
              const bounds = markerLayer.getBounds();
              if (bounds.isValid()) {
                map.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 });
              }
            } catch {
              // ignore if bounds calculation fails
            }
          }
        } catch (err) {
          console.error("Leaflet map initialization error:", err);
        }
      })
      .catch((err) => {
        console.error("Failed to load Leaflet:", err);
      });

    return () => {
      cancelled = true;
      if (mapInstance) {
        try {
          mapInstance.remove();
        } catch {
          // ignore removal errors
        }
        mapInstance = null;
      }
    };
  }, [items, navigate]);

  return (
    <div
      ref={containerRef}
      style={{ height, zIndex: 0 }}
      className="w-full overflow-hidden rounded-2xl border bg-muted shadow-soft relative"
    />
  );
}
