import { cn } from "../../lib/utils";
import { initials } from "../../lib/utils";

/* Avatar that renders an image when available, otherwise colored initials.
   Color is derived deterministically from the name for a lively, varied look. */
const palette = [
  "bg-brand-100 text-brand-700",
  "bg-[#FFE9E0] text-[#693B55]",
  "bg-[#FFC4B1] text-[#693B55]",
  "bg-[#FCE5E9] text-[#8D304A]",
  "bg-rose-100 text-rose-700",
  "bg-brand-50 text-brand-700",
];

function colorFor(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export function Avatar({ name = "", src, size = "md", className }) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold overflow-hidden shrink-0",
        sizes[size],
        !src && colorFor(name),
        className
      )}
      title={name}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        initials(name) || "?"
      )}
    </div>
  );
}
