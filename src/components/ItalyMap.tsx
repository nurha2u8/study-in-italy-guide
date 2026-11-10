import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { University } from "@/data/universities";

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
  const mapRef = useRef<any>(null);
  const markerGroupRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const navigate = useNavigate();

  // 1. Initialize Map once
  useEffect(() => {
    ensureLeafletCss();
    let unmounted = false;

    import("leaflet")
      .then((L) => {
        if (unmounted || !containerRef.current) return;
        leafletRef.current = L;

        // If map already exists on this container, clean it up first
        if (mapRef.current) {
          try {
            mapRef.current.remove();
          } catch {
            // ignore
          }
          mapRef.current = null;
        }

        if ((containerRef.current as any)._leaflet_id) {
          delete (containerRef.current as any)._leaflet_id;
        }

        const map = L.map(containerRef.current, {
          center: [42.5, 12.5],
          zoom: 6,
          scrollWheelZoom: false,
        });
        mapRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map);

        const markerGroup = L.featureGroup().addTo(map);
        markerGroupRef.current = markerGroup;

        // Trigger marker update
        renderMarkers();
      })
      .catch((err) => {
        console.error("Failed to load Leaflet map:", err);
      });

    return () => {
      unmounted = true;
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // ignore
        }
        mapRef.current = null;
        markerGroupRef.current = null;
      }
    };
  }, []);

  // 2. Render / update markers when items change
  const renderMarkers = () => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const markerGroup = markerGroupRef.current;
    if (!L || !map || !markerGroup) return;

    markerGroup.clearLayers();

    const customIcon = L.divIcon({
      className: "leaflet-university-marker",
      html: `
        <div style="
          position: relative;
          width: 28px;
          height: 28px;
          background: #b5532f;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 2px solid #ffffff;
          box-shadow: 0 3px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        ">
          <div style="
            width: 8px;
            height: 8px;
            background: #ffffff;
            border-radius: 50%;
          "></div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
      popupAnchor: [0, -28],
    });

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
        navigate({ to: "/blog/$slug", params: { slug: u.slug } });
      };

      popupDiv.append(titleEl, subtitleEl, btn);
      marker.bindPopup(popupDiv);
      marker.addTo(markerGroup);
    });

    if (items.length === 1 && items[0]) {
      map.setView([items[0].lat, items[0].lng], 12);
    } else if (items.length > 1) {
      try {
        const bounds = markerGroup.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 });
        }
      } catch {
        // ignore bounds errors
      }
    }
  };

  useEffect(() => {
    renderMarkers();
  }, [items]);

  return (
    <div
      ref={containerRef}
      style={{ height, zIndex: 0 }}
      className="w-full overflow-hidden rounded-2xl border bg-muted shadow-soft relative"
    />
  );
}
