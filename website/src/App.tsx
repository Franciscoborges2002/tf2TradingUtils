import { useState } from "react";
import { Hero } from "@/components/Hero";
import { SiteGrid } from "@/components/SiteGrid";
import { ScriptsPanel } from "@/components/ScriptsPanel";
import { Footer } from "@/components/Footer";

function App() {
  const [selectedSite, setSelectedSite] = useState("Backpack.tf");

  return (
    <div className="bg-background min-h-screen">
      <Hero />
      <SiteGrid selected={selectedSite} onSelect={setSelectedSite} />
      <ScriptsPanel key={selectedSite} selectedSite={selectedSite} />
      <Footer />
    </div>
  );
}

export default App;
