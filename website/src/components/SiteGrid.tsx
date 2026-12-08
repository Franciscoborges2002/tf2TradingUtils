import { siteOrder, siteData } from "@/data/sites";

interface SiteGridProps {
  selected: string;
  onSelect: (name: string) => void;
}

export function SiteGrid({ selected, onSelect }: SiteGridProps) {
  return (
    <div className="px-6 sm:px-16 pt-16 sm:pt-18 pb-10 flex flex-col gap-9">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="m-0 font-heading font-semibold text-2xl text-white">Supported sites</h2>
        <p className="m-0 text-sm text-white/50">Click a site to see the scripts that run there.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {siteOrder.map((name) => {
          const site = siteData[name];
          const isSelected = selected === name;
          return (
            <button
              key={name}
              onClick={() => onSelect(name)}
              className="cursor-pointer text-center rounded-[10px] px-4 py-5.5 flex flex-col gap-2.5 items-center transition-colors border-[1.5px]"
              style={{
                background: isSelected ? "var(--surface-selected)" : "var(--surface)",
                borderColor: isSelected ? "var(--primary)" : "rgba(255,255,255,.08)",
              }}
            >
              <div
                className="size-9.5 rounded-full flex items-center justify-center font-heading font-bold text-sm"
                style={{ background: site.color, color: site.textColor }}
              >
                {site.letter}
              </div>
              <div className="font-heading font-semibold text-sm text-white">{site.name}</div>
              <div className="text-xs leading-relaxed text-white/50">{site.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
