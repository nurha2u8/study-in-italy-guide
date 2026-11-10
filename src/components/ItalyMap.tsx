import { useEffect, useRef, useState } from "react";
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

export function ItalyMap({ items, height = 620 }: { items: University[]; height?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerGroupRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const navigate = useNavigate();
  const [mapLoaded, setMapLoaded] = useState(false);

  // 1. Initialize Map once
  useEffect(() => {
    ensureLeafletCss();
    let unmounted = false;

    import("leaflet")
      .then((L) => {
        if (unmounted || !containerRef.current) return;
        leafletRef.current = L;

        // Clean up previous instance if any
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
          minZoom: 5,
          maxZoom: 18,
          scrollWheelZoom: true, // Smooth mouse wheel zoom enabled!
          touchZoom: true,       // 2-finger pinch-to-zoom enabled!
          doubleClickZoom: true,
          boxZoom: true,
          zoomControl: false,    // Custom zoom controls below for modern styling
        });
        mapRef.current = map;

        // Add standard zoom control with custom placement
        L.control.zoom({ position: "topright" }).addTo(map);

        // English-labeled Carto tiles - all labels in English worldwide
        L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',
          subdomains: "abcd",
          maxZoom: 19,
        }).addTo(map);

        const markerGroup = L.featureGroup().addTo(map);
        markerGroupRef.current = markerGroup;

        setMapLoaded(true);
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
      popupDiv.style.cssText = "font-family: 'Manrope', system-ui, sans-serif; padding: 6px; min-width: 200px;";

      const titleEl = document.createElement("strong");
      titleEl.style.cssText = "display: block; font-size: 14px; color: #1c1917; line-height: 1.3;";
      titleEl.textContent = u.name;

      const subtitleEl = document.createElement("p");
      subtitleEl.style.cssText = "margin: 4px 0 10px 0; font-size: 12px; color: #78716c;";
      subtitleEl.textContent = `${u.city}, ${u.region} (Italy)`;

      const badgeEl = document.createElement("span");
      badgeEl.style.cssText = "display: inline-block; background: #f5f5f4; color: #b5532f; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; margin-bottom: 8px;";
      badgeEl.textContent = "Public University";

      const btn = document.createElement("button");
      btn.textContent = "View University Guide →";
      btn.style.cssText = `
        display: block;
        width: 100%;
        text-align: center;
        background-color: #b5532f;
        color: #ffffff;
        font-weight: 700;
        font-size: 11px;
        padding: 7px 14px;
        border-radius: 9999px;
        border: none;
        cursor: pointer;
        font-family: inherit;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      `;
      btn.onclick = () => {
        navigate({ to: "/blog/$slug", params: { slug: u.slug } });
      };

      popupDiv.appendChild(titleEl);
      popupDiv.appendChild(subtitleEl);
      popupDiv.appendChild(badgeEl);
      popupDiv.appendChild(btn);

      marker.bindPopup(popupDiv, { maxWidth: 260 });
      markerGroup.addLayer(marker);
    });

    // Auto-fit bounds if we have markers
    if (items.length > 0 && items.length < 47) {
      try {
        const bounds = markerGroup.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
        }
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    if (mapLoaded) {
      renderMarkers();
    }
  }, [items, mapLoaded]);

  function handleResetView() {
    if (mapRef.current) {
      mapRef.current.setView([42.5, 12.5], 6, { animate: true });
    }
  }

  function handleZoomIn() {
    if (mapRef.current) mapRef.current.zoomIn();
  }

  function handleZoomOut() {
    if (mapRef.current) mapRef.current.zoomOut();
  }

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-border/60 bg-muted/20 shadow-soft">
      {/* Floating English Interactive Controls */}
      <div className="absolute top-4 left-4 z-[500] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleResetView}
          className="rounded-full border bg-card/95 backdrop-blur px-3.5 py-1.5 text-xs font-bold text-foreground shadow-sm hover:bg-muted transition"
        >
          📍 Reset Italy View
        </button>
        <span className="hidden sm:inline-block rounded-full bg-card/90 backdrop-blur px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm">
          💡 Zoom with mouse wheel or pinch with 2 fingers
        </span>
      </div>

      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: `${height}px`,
          touchAction: "pan-x pan-y", // Enables smooth touch gestures & 2-finger zoom without blocking page
        }}
        className="w-full"
      />
    </div>
  );
}
