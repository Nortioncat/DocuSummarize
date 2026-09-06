import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Moon, Sun } from "lucide-react";

import Home from "./pages/Home";
import Processing from "./pages/Processing";
import Results from "./pages/Results";

function App() {
  const [isDark, setIsDark] = useState(true); // Default to dark mode based on the initial design

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 relative transition-colors duration-300">
        {/* Dynamic Background Effect */}
        <div className="fixed inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03] dark:opacity-100"></div>
        
        {/* Theme Toggle Button */}
        <div className="absolute top-4 right-4 z-50">
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-full bg-secondary/50 hover:bg-secondary text-secondary-foreground transition-all shadow-md backdrop-blur-md border border-border"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>

        <main className="relative z-10 w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/processing/:jobId" element={<Processing />} />
            <Route path="/results/:documentId" element={<Results />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;