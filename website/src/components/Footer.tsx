import { SiGithub, SiSteam, SiCodeberg } from "@icons-pack/react-simple-icons";
import { History } from "lucide-react";

export function Footer() {
  return (
    <div className="bg-panel px-6 sm:px-16 py-7 flex justify-between items-center flex-wrap gap-4">
      <span className="text-[13px] text-white/40">© 2026 TF2TradingUtils</span>
      <div className="flex gap-5.5">
        <a
          href="https://github.com/Franciscoborges2002/tf2TradingUtils"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-white/75 no-underline font-medium text-[13px] hover:text-white transition-colors"
        >
          <SiGithub size={18} />
          GitHub
        </a>
        <a
          href="https://github.com/Franciscoborges2002/tf2TradingUtils/blob/main/CHANGELOG.md"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-white/75 no-underline font-medium text-[13px] hover:text-white transition-colors"
        >
          <History size={18} />
          Changelog
        </a>
        <a
          href="https://steamcommunity.com/groups/tf2tradingutils"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-white/75 no-underline font-medium text-[13px] hover:text-white transition-colors"
        >
          <SiSteam size={18} />
          Steam Group
        </a>
        <a
          href="https://codeberg.org/fborges02/tf2TradingUtils"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-white/50 no-underline font-medium text-[13px] hover:text-white/75 transition-colors"
        >
          <SiCodeberg size={16} />
          Codeberg
        </a>
      </div>
    </div>
  );
}
