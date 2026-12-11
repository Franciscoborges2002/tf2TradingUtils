import { SiGooglechrome, SiFirefoxbrowser } from "@icons-pack/react-simple-icons";
import { asset } from "@/lib/asset";

const CHROME_URL =
  "https://chromewebstore.google.com/detail/tf2tradingutils/pjfeekdjhfcpaphlmapjeamcakidicjf";
const FIREFOX_URL = "https://addons.mozilla.org/pt-PT/firefox/addon/tf2tradingutils/";

export function Hero() {
  return (
    <div className="bg-panel px-6 py-24 sm:px-12 sm:py-36 flex flex-col items-center justify-center text-center gap-7 min-h-[85vh]">
      <img src={asset("logo.svg")} alt="TF2TradingUtils logo" className="size-20 sm:size-22 rounded-2xl" />
      <div className="flex flex-col gap-3.5 items-center">
        <h1 className="m-0 font-heading font-semibold text-4xl sm:text-5xl text-white tracking-wide">
          TF2TRADINGUTILS
        </h1>
        <p className="m-0 text-lg text-white/65 max-w-xl">
          Trade smarter on TF2's trading sites — one extension, five sites enhanced.
        </p>
      </div>
      <div className="flex gap-4 flex-wrap justify-center">
        <a
          href={CHROME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 bg-transparent text-white no-underline font-semibold text-sm px-6.5 py-3.5 rounded-md border-2 border-white/35 hover:border-white/60 transition-colors"
        >
          <SiGooglechrome size={18} />
          Download for Chrome
        </a>
        <a
          href={FIREFOX_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 bg-primary text-white no-underline font-semibold text-sm px-6.5 py-3.5 rounded-md hover:bg-primary/90 transition-colors"
        >
          <SiFirefoxbrowser size={18} />
          Download for Firefox
        </a>
      </div>
      <div className="flex gap-2.5">
        <span className="font-mono text-[11px] font-semibold text-[#c0c0c0] bg-white/6 px-2.5 py-1.25 rounded tracking-wide">
          v1.3.1
        </span>
        <span className="font-mono text-[11px] font-semibold text-[#c0c0c0] bg-white/6 px-2.5 py-1.25 rounded tracking-wide">
          300+ users
        </span>
      </div>
    </div>
  );
}
