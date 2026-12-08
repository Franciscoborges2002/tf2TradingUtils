import { useState } from "react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { History } from "lucide-react";
import { siteData, githubUrl, changelogUrl, resolveScript, type ScriptVariant } from "@/data/sites";
import { asset } from "@/lib/asset";

interface ScriptsPanelProps {
  selectedSite: string;
}

export function ScriptsPanel({ selectedSite }: ScriptsPanelProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const site = siteData[selectedSite as keyof typeof siteData];
  const activeIndex = Math.min(selectedIndex, site.scripts.length - 1);
  const script = site.scripts[activeIndex];
  const shown = resolveScript(script, variantIndex);

  /** Picks a script and goes back to its first variant. */
  const selectScript = (index: number) => {
    setSelectedIndex(index);
    setVariantIndex(0);
  };

  return (
    <div className="px-6 sm:px-16 pb-16 sm:pb-18">
      <div className="bg-surface-2 border border-white/8 rounded-[10px] px-6 py-8 sm:px-9 flex flex-col gap-4.5">
        <div className="flex items-center gap-3">
          <span className="size-2.5 rounded-full" style={{ background: site.color }} />
          <span className="font-heading font-semibold text-sm text-white tracking-wide uppercase">
            Scripts active on {site.name}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[25%_5%_70%]">
          <div className="flex flex-col gap-1">
            {site.scripts.map((s, i) => {
              const isSelected = i === activeIndex;
              return (
                <button
                  key={s.slug}
                  onClick={() => selectScript(i)}
                  className="cursor-pointer text-left px-3.5 py-2.75 rounded-md border-l-3 transition-colors"
                  style={{
                    background: isSelected ? "rgba(179,81,18,.14)" : "transparent",
                    borderLeftColor: isSelected ? "var(--primary)" : "transparent",
                  }}
                >
                  <span
                    className="font-medium text-[13.5px]"
                    style={{ color: isSelected ? "#fff" : "rgba(255,255,255,.6)" }}
                  >
                    {s.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div />

          <div className="bg-[#1b1712] border border-white/7 rounded-lg overflow-hidden mt-4 md:mt-0">
            <div className="flex justify-between items-center px-6 py-4 bg-white/3 border-b border-white/6">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="m-0 font-heading font-semibold text-lg text-white">{script.name}</h2>
                {script.variants && (
                  <VariantSwitch
                    variants={script.variants}
                    activeIndex={Math.min(variantIndex, script.variants.length - 1)}
                    onSelect={setVariantIndex}
                  />
                )}
              </div>
              <div className="flex gap-4.5">
                <a
                  href={githubUrl(shown.githubPath)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-white/60 no-underline font-medium text-xs hover:text-white/85 transition-colors"
                >
                  <SiGithub size={14} />
                  GitHub
                </a>
                <a
                  href={changelogUrl(shown.githubPath)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-white/60 no-underline font-medium text-xs hover:text-white/85 transition-colors"
                >
                  <History size={14} />
                  Changelog
                </a>
              </div>
            </div>

            <div className="px-6 py-5.5 flex flex-col gap-3.5">
              <p className="m-0 text-sm leading-relaxed text-white/75">{shown.description}</p>
              {/* Background helper scripts have nothing visible to screenshot, so they get no image box. */}
              {shown.image && (
                // Fit the whole screenshot in the frame (no cropping, no upscaling past its real size); click for full size.
                <a
                  href={asset(shown.image)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open full size"
                  className="w-full h-72 p-3 rounded-md border border-white/10 bg-[#120f0c] flex items-center justify-center cursor-zoom-in"
                >
                  <img
                    src={asset(shown.image)}
                    alt={`${script.name} screenshot`}
                    className="max-w-full max-h-full object-contain rounded"
                  />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface VariantSwitchProps {
  variants: ScriptVariant[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

/**
 * @brief Classic / New switch for a script with several UI versions; a single version shows as "<label> only".
 * @param props The variants, the chosen one, and what to call when another is picked.
 * @return The switch, or the "only" label.
 */
function VariantSwitch({ variants, activeIndex, onSelect }: VariantSwitchProps) {
  if (variants.length === 1) {
    return (
      <span className="px-2 py-0.5 rounded-full border border-white/15 text-white/55 text-[11px] font-medium">
        {variants[0].label} only
      </span>
    );
  }

  return (
    <div className="flex rounded-full border border-white/15 p-0.5" role="tablist" aria-label="Site version">
      {variants.map((variant, i) => {
        const isActive = i === activeIndex;
        return (
          <button
            key={variant.label}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(i)}
            className="cursor-pointer px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors"
            style={{
              background: isActive ? "var(--primary)" : "transparent",
              color: isActive ? "#fff" : "rgba(255,255,255,.6)",
            }}
          >
            {variant.label}
          </button>
        );
      })}
    </div>
  );
}
