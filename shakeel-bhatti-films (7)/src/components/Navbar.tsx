import { useState, useEffect } from "react";
import { Menu, X, ArrowRight, ShieldCheck } from "lucide-react";

interface NavbarProps {
  onNavigate: (view: "home" | "admin") => void;
  currentView: "home" | "admin";
}

export default function Navbar({ onNavigate, currentView }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { name: "Home", href: "#home" },
    { name: "Portfolio", href: "#portfolio" },
    { name: "Packages & Rates", href: "#packages" },
    { name: "Contact", href: "#contact" },
  ];

  const handleNavigation = (href: string) => {
    setMobileMenuOpen(false);
    onNavigate("home");
    setTimeout(() => {
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 120);
  };

  return (
    <nav
      id="main-navbar"
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-in-out ${
        isScrolled || currentView === "admin"
          ? "bg-black/95 backdrop-blur-md py-4 border-b border-zinc-900"
          : "bg-gradient-to-b from-black/80 to-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo Header */}
          <div 
            onClick={() => { onNavigate("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-8 h-8 bg-black border border-[#D4AF37] text-[#D4AF37] rounded-none flex items-center justify-center font-bold text-sm font-display transition-all duration-500 group-hover:bg-[#D4AF37] group-hover:text-black">
              SBF
            </div>
            <div>
              <span className="block font-display font-black text-sm sm:text-base tracking-[0.2em] text-white uppercase group-hover:text-[#D4AF37] transition-colors duration-300">
                SBF SHAKEEL BHATTI FILMS
              </span>
              <span className="block font-mono text-[8px] tracking-[0.35em] text-zinc-500 uppercase mt-0.5">
                HYDERABAD • CINEMATIC STORYTELLERS
              </span>
            </div>
          </div>

          {/* Desktop Controls */}
          {currentView === "home" ? (
            <div className="hidden md:flex items-center space-x-8">
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className="font-sans text-[10px] tracking-widest text-zinc-400 hover:text-[#D4AF37] font-bold transition-colors duration-300 uppercase relative py-2 cursor-pointer"
                >
                  {item.name}
                </button>
              ))}
              
              <button
                id="header-admin-btn-desktop"
                onClick={() => onNavigate("admin")}
                className="flex items-center space-x-1.5 px-4 py-1.5 border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black transition-all duration-300 font-sans font-semibold text-[9px] uppercase tracking-widest cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Console</span>
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center space-x-4">
              <button
                id="nav-exit-admin-desktop"
                onClick={() => onNavigate("home")}
                className="flex items-center space-x-2 px-5 py-2 border border-zinc-800 bg-[#060606] text-[#D4AF37] hover:border-[#D4AF37] transition-all duration-300 uppercase font-sans text-[10px] tracking-widest cursor-pointer"
              >
                <span>View Public Site</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mobile hamburger */}
          <div className="flex md:hidden items-center space-x-2">
            {currentView === "home" && (
              <button
                id="header-admin-btn-mobile"
                onClick={() => onNavigate("admin")}
                className="p-2 bg-[#060606] border border-zinc-900 text-zinc-400"
                title="Admin Panel"
              >
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              </button>
            )}
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 bg-[#060606] border border-zinc-900 text-zinc-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile nav dropdown */}
      {mobileMenuOpen && (
        <div id="mobile-nav-panel" className="md:hidden absolute top-full left-0 w-full bg-black border-b border-zinc-905">
          <div className="px-4 pt-2 pb-6 space-y-3 bg-black">
            {currentView === "home" ? (
              <>
                {menuItems.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => handleNavigation(item.href)}
                    className="block w-full text-left px-3 py-3 rounded text-xs font-sans font-bold text-zinc-350 hover:text-[#D4AF37] uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    {item.name}
                  </button>
                ))}
                <div className="pt-2 border-t border-zinc-900">
                  <button
                    onClick={() => { setMobileMenuOpen(false); onNavigate("admin"); }}
                    className="flex items-center justify-between w-full px-4 py-3 bg-[#060606] text-[#D4AF37] font-sans text-[10px] tracking-widest border border-zinc-900 uppercase font-bold cursor-pointer"
                  >
                    <span>Unlock Admin Console</span>
                    <ShieldCheck className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={() => { setMobileMenuOpen(false); onNavigate("home"); }}
                className="flex items-center justify-center space-x-2 w-full px-4 py-4 bg-black border border-[#D4AF37] text-[#D4AF37] font-sans font-bold tracking-widest uppercase cursor-pointer text-xs"
              >
                <span>View Public Site</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
