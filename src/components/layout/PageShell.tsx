import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function PageShell() {
  const visualEffectsClass = import.meta.env.VITE_ENABLE_VISUAL_EFFECTS === "false" ? "visual-effects-off" : "";

  return (
    <div className={`min-h-screen overflow-hidden bg-rice-100 text-ink-800 ${visualEffectsClass}`}>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
