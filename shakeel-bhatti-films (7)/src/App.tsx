import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Portfolio from "./components/Portfolio";
import Pricing from "./components/Pricing";
import Contact from "./components/Contact";
import AdminPanel from "./components/AdminPanel";
import { VideoEntry, PackageEntry, RateCardMeta } from "./types";
import { getVideos, getRateCardInfo, getDbPackages } from "./supabaseClient";
import { MapPin, Phone, Mail, Youtube, Instagram } from "lucide-react";

// Default pre-loaded packages as defined by specific business requirements
const defaultPackages: PackageEntry[] = [
  {
    id: "starter",
    title: "Starter",
    price: 15000,
    description: "Ideal for intimate local gatherings and simple event archives.",
    features: [
      "One Professional Camera setup",
      "Simple Clean Edit post-production",
      "High-definition deliverables via web transfer",
      "Up to 5 hours coverage",
      "Overtime options available"
    ]
  },
  {
    id: "standard",
    title: "Standard",
    price: 20000,
    description: "Comprehensive dual-coverage for gorgeous documentary archives.",
    features: [
      "Lead Cinematographer / Cameraman",
      "Dedicated Candid Photographer",
      "Documentary Style full Event Edit",
      "Color-graded cinematic grading",
      "Up to 8 hours venue presence"
    ]
  },
  {
    id: "silver",
    title: "Silver",
    price: 25000,
    description: "Our premium signature package for unmatched coverage and creative framing.",
    features: [
      "Lead Cinematographer / Cameraman",
      "Assistant / Second Shooter",
      "Candid Photographer",
      "Documentary Style Edit",
      "Enhanced color correction pipeline",
      "Private cloud gallery transfer"
    ]
  },
  {
    id: "diamond",
    title: "Diamond",
    price: 40000,
    description: "The absolute zenith of cinema. A fully-loaded crew for ultimate luxury storytelling.",
    features: [
      "Lead Cameraman + Assistant Shooter",
      "Cinematic Aerial Drone Coverage",
      "Master Cinematic Editing & Treatment",
      "High-energy Highlights Film & Reels",
      "Candid Photographer",
      "Dedicated Portrait Photographer",
      "1,000+ USB Finished Digital Photos",
      "1 Premium Printed Hardcover Album"
    ]
  }
];

export default function App() {
  const [view, setView] = useState<"home" | "admin">("home");
  const [videos, setVideos] = useState<VideoEntry[]>([]);
  const [packages, setPackages] = useState<PackageEntry[]>([]);
  const [rateCard, setRateCard] = useState<RateCardMeta>({
    fileName: "Shakeel_Bhatti_Films_Rate_Card.pdf",
    updatedAt: "",
    hasCustomFile: false
  });

  const [prefilledPackage, setPrefilledPackage] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Parse path or hash to transition instantly to admin panel at /sb-admin
  useEffect(() => {
    const handleRouting = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path === "/sb-admin" || hash === "#/sb-admin" || hash === "#sb-admin") {
        setView("admin");
      } else {
        setView("home");
      }
    };

    handleRouting();
    window.addEventListener("hashchange", handleRouting);
    window.addEventListener("popstate", handleRouting);
    return () => {
      window.removeEventListener("hashchange", handleRouting);
      window.removeEventListener("popstate", handleRouting);
    };
  }, []);

  // Sync initial list items via Supabase triggers
  const fetchData = async () => {
    try {
      // 1. Fetch live video media feed
      const vData = await getVideos();
      setVideos(vData);

      // 2. Fetch custom PDF rate metadata
      const rData = await getRateCardInfo();
      setRateCard(rData);

      // 3. Load Custom prices globally from database
      const dbPackages = await getDbPackages();
      if (dbPackages && dbPackages.length > 0) {
        setPackages(dbPackages);
      } else {
        setPackages(JSON.parse(JSON.stringify(defaultPackages)));
      }
    } catch (err) {
      console.error("Error loaded database synchronisation: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewChange = (newView: "home" | "admin") => {
    setView(newView);
    if (newView === "admin") {
      window.location.hash = "#/sb-admin";
    } else {
      window.location.hash = "";
      window.history.pushState("", document.title, window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBookPackage = (pkgTitle: string) => {
    setPrefilledPackage(pkgTitle);
    const element = document.getElementById("contact");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div id="sb-root-layout" className="relative min-h-screen bg-black text-zinc-100 flex flex-col justify-between selection:bg-[#D4AF37] selection:text-black">
      <div className="film-grain pointer-events-none select-none" />

      {/* Corporate Sticky Navbar */}
      <Navbar onNavigate={handleViewChange} currentView={view} />

      {/* Main Container Views */}
      <main className="flex-grow">
        {loading ? (
          <div className="min-h-screen flex flex-col items-center justify-center bg-black">
            <div className="w-10 h-10 border-4 border-zinc-900 border-t-[#D4AF37] rounded-full animate-spin mb-4" />
            <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-[#D4AF37] font-semibold animate-pulse">
              Buffering SBF Showreels...
            </span>
          </div>
        ) : view === "home" ? (
          <div id="web-front-end" className="animate-in fade-in duration-350">
            {/* 1. HERO CAPTION PANEL */}
            <Hero
              onExploreClick={() => {
                const el = document.getElementById("portfolio");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              onBookClick={() => {
                const el = document.getElementById("contact");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              rateCardUrl={rateCard.url}
            />

            {/* 2. DYNAMIC PORTFOLIO VIDEO GALLERY */}
            <Portfolio videos={videos} />

            {/* 3. RESPONSIVE WEDDING PACKAGES GRID */}
            <Pricing
              rateCard={rateCard}
              onBookClick={handleBookPackage}
            />

            {/* 4. BOOKINGS FORM & OF CONTACT CORRIDORS */}
            <Contact
              prefilledPackage={prefilledPackage}
              onClearPrefill={() => setPrefilledPackage("")}
            />
          </div>
        ) : (
          <div id="web-control-panel" className="animate-in fade-in duration-300">
            {/* 5. BACKEND RESTORATIVE CONTROL DESK */}
            <AdminPanel
              videos={videos}
              packages={packages}
              rateCard={rateCard}
              onRefreshData={fetchData}
            />
          </div>
        )}
      </main>

      {/* PREMIUM HIGH-CONTRAST BRAND FOOTER */}
      <footer id="main-footer" className="bg-zinc-950 border-t border-zinc-900 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 border-b border-zinc-900 pb-12 mb-12">
            
            {/* Column 1: Slogan */}
            <div className="md:col-span-2">
              <span className="font-display font-black text-base sm:text-lg tracking-[0.2em] text-white uppercase block">
                SBF SHAKEEL BHATTI FILMS
              </span>
              <span className="block font-mono text-[8px] tracking-[0.3em] text-[#D4AF37] uppercase mt-1">
                WE DON'T JUST CAPTURE MOMENTS, WE TELL YOUR STORY FOREVER
              </span>
              <p className="mt-4 text-zinc-500 text-xs font-light max-w-sm leading-relaxed">
                Hyderabad's elite visual storytellers. Memories that last a lifetime. Custom cinematic grade wedding documentaries, music video reels, and corporate campaign masterpieces captured around Pakistan.
              </p>
            </div>

            {/* Column 2: Location */}
            <div>
              <span className="block font-mono text-[9px] tracking-[0.25em] text-zinc-400 uppercase font-bold mb-4">
                Operations Base
              </span>
              <ul className="space-y-2 text-xs text-zinc-500 font-light leading-relaxed">
                <li className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0" />
                  <span className="uppercase font-semibold tracking-wide text-zinc-300">Hyderabad, Sindh</span>
                </li>
                <li>Serving all major zones including Karachi, Jamshoro, Mirpur Khas, and Islamabad.</li>
              </ul>
            </div>

            {/* Column 3: Contacts */}
            <div>
              <span className="block font-mono text-[9px] tracking-[0.25em] text-zinc-400 uppercase font-bold mb-4">
                Official Channels
              </span>
              <ul className="space-y-3 text-xs text-zinc-500 font-light font-mono leading-relaxed">
                <li className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0" />
                  <a href="tel:+923462735263" className="hover:text-[#D4AF37] transition-colors">+92 346 2735263</a>
                </li>
                <li className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0" />
                  <a href="tel:+923163956608" className="hover:text-[#D4AF37] transition-colors">+92 316 3956608</a>
                </li>
                <li className="flex items-center space-x-2.5">
                  <Mail className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0" />
                  <a href="mailto:shakeelbhattifilims@gmail.com" className="hover:text-[#D4AF37] transition-colors font-mono">shakeelbhattifilims@gmail.com</a>
                </li>
              </ul>
            </div>

          </div>

          {/* Copyright ribbon block */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-zinc-650 font-mono uppercase tracking-wider">
            <div>
              &copy; {new Date().getFullYear()} SBF SHAKEEL BHATTI FILMS. REGISTERED WORKSPACE ID.
            </div>
            
            {/* Quick staff gateway and socials */}
            <div className="flex items-center space-x-5">
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-[#D4AF37] transition-colors" title="YouTube Feed">
                <Youtube className="w-4 h-4" />
              </a>
              <a href="https://instagram.com/shakeelbhattifilims" target="_blank" rel="noreferrer" className="hover:text-[#D4AF37] transition-colors" title="Instagram Reel Feed">
                <Instagram className="w-4 h-4" />
              </a>
              <span className="text-zinc-800">|</span>
              <button 
                id="footer-staff-login-btn"
                onClick={() => handleViewChange(view === "home" ? "admin" : "home")}
                className="text-[9px] tracking-widest uppercase text-zinc-500 hover:text-[#D4AF37] font-black cursor-pointer"
              >
                {view === "home" ? "Unlock Console" : "Return To Interface"}
              </button>
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
}
