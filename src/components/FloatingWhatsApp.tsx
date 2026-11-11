import { BRAND } from "@/data/brand";
import { WhatsAppIcon } from "@/components/Icons";
import { useDraggable } from "@/lib/useDraggable";

export function FloatingWhatsApp() {
  const { ref, style, isDragging, dragProps } = useDraggable({
    storageKey: "euro_wa_float_pos",
  });

  return (
    <div
      ref={ref}
      style={style}
      {...dragProps}
      className={`fixed bottom-5 left-4 sm:bottom-6 sm:left-6 z-40 select-none ${
        isDragging ? "cursor-grabbing opacity-90 scale-105" : "cursor-grab"
      }`}
      title="Drag to reposition anywhere on screen"
    >
      <a
        href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
          "Hello! I need guidance for Italian university admission & DSU scholarship."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Direct WhatsApp Counselor (Draggable)"
        className="group relative flex items-center gap-2 rounded-full wa-brand-btn px-4 py-2.5 text-xs font-bold shadow-xl animate-pulse-ring-wa transition-transform active:scale-95 btn-interactive"
      >
        <WhatsAppIcon className="h-4 w-4 fill-current shrink-0" />
        <span className="hidden sm:inline font-extrabold tracking-tight">WhatsApp Help</span>
        {/* Subtle drag handle dots */}
        <span
          className="opacity-40 group-hover:opacity-80 transition-opacity text-[10px] hidden sm:inline ml-0.5"
          title="Drag to move"
        >
          ⠿
        </span>
      </a>
    </div>
  );
}
