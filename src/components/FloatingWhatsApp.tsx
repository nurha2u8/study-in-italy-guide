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
      className={`fixed bottom-[74px] left-3 sm:bottom-6 sm:left-6 z-40 select-none ${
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
        className="group relative flex h-12 w-12 sm:h-auto sm:w-auto items-center justify-center sm:justify-start gap-2 rounded-full wa-brand-btn p-0 sm:px-4 sm:py-2.5 text-xs font-bold shadow-xl animate-pulse-ring-wa transition-transform active:scale-95 btn-interactive"
      >
        <WhatsAppIcon className="h-5 w-5 sm:h-4 sm:w-4 fill-current shrink-0" />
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
