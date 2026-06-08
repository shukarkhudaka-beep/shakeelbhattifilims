import { useState } from "react";
import { Check, Download, Info, Sparkles, Shield, Receipt, HelpCircle, Layers, Gem, Camera, Plane, Film, Sparkle } from "lucide-react";
import { RateCardMeta } from "../types";

interface PricingProps {
  rateCard: RateCardMeta;
  onBookClick: (pkgTitle: string) => void;
}

export default function Pricing({ rateCard, onBookClick }: PricingProps) {
  const [activeTab, setActiveTab] = useState<"packages" | "individual">("packages");

  // Format PKR
  const formatPKR = (amount: number) => {
    return `Rs. ${amount.toLocaleString("en-US")}`;
  };

  // 1. HARDCODED DYNAMIC WEDDING PACKAGES - enriched with specific visuals
  const weddingPackages = [
    {
      id: "starter",
      title: "STARTER",
      price: 15000,
      description: "Ideal for intimate local gatherings and simple event archives.",
      features: [
        "One Professional Camera setup",
        "Simple Clean Edit post-production",
        "High-definition deliverables via web transfer",
        "Up to 5 hours coverage",
        "Overtime options available"
      ],
      image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=400", // camera setup
      accentColor: "border-orange-500/40 text-orange-400 focus:border-orange-500",
      themeBg: "colorful-card-bronze glow-bronze",
      badgeText: "Bronze Package"
    },
    {
      id: "standard",
      title: "STANDARD",
      price: 20000,
      description: "Comprehensive dual-coverage for gorgeous documentary archives.",
      features: [
        "Lead Cinematographer / Cameraman",
        "Dedicated Candid Photographer",
        "Documentary Style full Event Edit",
        "Color-graded cinematic grading",
        "Up to 8 hours venue presence"
      ],
      image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=400", // cinematic cameraman
      accentColor: "border-sky-500/40 text-sky-400 focus:border-sky-500",
      themeBg: "colorful-card-silver glow-silver",
      badgeText: "Premium Duo"
    },
    {
      id: "silver",
      title: "SILVER",
      price: 25000,
      description: "Our premium signature package for unmatched coverage and creative framing.",
      features: [
        "Lead Cinematographer / Cameraman",
        "Assistant / Second Shooter",
        "Candid Photographer",
        "Documentary Style Edit",
        "Enhanced color correction pipeline",
        "Private cloud gallery transfer"
      ],
      image: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=400", // bokeh lens
      isPopular: true,
      accentColor: "border-yellow-500/80 text-[#D4AF37] focus:border-yellow-500",
      themeBg: "colorful-card-gold glow-gold",
      badgeText: "Best Seller"
    },
    {
      id: "diamond",
      title: "DIAMOND",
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
      ],
      image: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&q=80&w=400", // aerial drone
      accentColor: "border-purple-500/50 text-purple-400 focus:border-purple-500",
      themeBg: "colorful-card-diamond glow-diamond",
      badgeText: "Imperial Diamond"
    }
  ];

  // 2. ADDITIONAL INDIVIDUAL SERVICES
  const cameraServices = [
    { name: "Lead Cameraman (Max 10 Hours)", price: 15000 },
    { name: "Assistant / Second Shooter", price: 8000 },
    { name: "Portrait Photographer", price: 10000 },
    { name: "Candid Photographer", price: 8000 }
  ];

  const droneServices = [
    { name: "Drone Coverage (Add-on to Package)", price: 7000 },
    { name: "Solo Use (Comprehensive Drone Shoot)", price: 10000 }
  ];

  const editingServices = [
    { name: "Cinematic Event Edit", price: 15000 },
    { name: "Documentary Style Edit", price: 8000 }
  ];

  const specializedEvents = [
    { name: "Full Pre-Wedding Shoot (Up to 3 hrs)", price: 25000 },
    { name: "Full Reception Coverage", price: 35000 }
  ];

  const getPackageIcon = (id: string) => {
    if (id === "starter") return <Camera className="w-4 h-4 text-orange-400" />;
    if (id === "standard") return <Layers className="w-4 h-4 text-sky-400" />;
    if (id === "silver") return <Sparkles className="w-4 h-4 text-[#D4AF37]" />;
    return <Gem className="w-4 h-4 text-purple-400" />;
  };

  return (
    <section id="packages" className="py-24 bg-black border-t border-zinc-950 relative overflow-hidden">
      
      {/* Background circular lens glowing effect - Colorful spotlights in pricing section */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-orange-500/5 blur-[100px] rounded-full pointer-events-none select-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/5 blur-[120px] rounded-full pointer-events-none select-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[350px] bg-[radial-gradient(circle_at_center,rgba(21,94,117,0.04)_0%,transparent_70%)] pointer-events-none select-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="font-mono text-xs text-[#D4AF37] uppercase tracking-[0.3em] font-black block mb-3 bg-gradient-to-r from-orange-400 via-yellow-400 to-teal-400 bg-clip-text text-transparent">
            INVESTMENT & PRICING PLANS
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-white uppercase select-none">
            CHOOSE YOUR COLORFUL <span className="text-gradient-teal-orange">SERVICES</span>
          </h2>
          <div className="w-16 h-[2px] bg-gradient-to-r from-orange-500 via-[#D4AF37] to-teal-500 mx-auto mt-4" />
          <p className="mt-6 font-sans text-xs sm:text-sm text-zinc-400 font-light tracking-wide leading-relaxed">
            Transparent, highly customized campaigns calculated for outstanding high-definition cinematic deliverables. Tap each plan options below.
          </p>
        </div>

        {/* Dynamic Tab Selector for Packages vs Add-Ons with Gorgeous Neon borders */}
        <div className="flex justify-center mb-16">
          <div className="inline-flex p-1.5 bg-[#080808] border border-zinc-900 rounded-none shadow-[0_4px_20px_rgba(249,115,22,0.1)]">
            <button
              onClick={() => setActiveTab("packages")}
              className={`px-6 py-2.5 text-xs font-black uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                activeTab === "packages"
                  ? "bg-gradient-to-r from-[#D4AF37] to-[#f97316] text-black font-extrabold shadow-md"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              Wedding Packages
            </button>
            <button
              onClick={() => setActiveTab("individual")}
              className={`px-6 py-2.5 text-xs font-black uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                activeTab === "individual"
                  ? "bg-gradient-to-r from-[#f97316] to-[#14b8a6] text-black font-extrabold shadow-md"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              Individual Rates & Add-Ons
            </button>
          </div>
        </div>

        {/* TAB 1: 4-COLUMN WEDDING PACKAGES GRID */}
        {activeTab === "packages" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch mb-16 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {weddingPackages.map((pkg) => {
              const matchesSilver = pkg.isPopular;
              return (
                <div
                  id={`pkg-${pkg.id}`}
                  key={pkg.id}
                  className={`flex flex-col justify-between p-5 rounded-none transition-all duration-500 group relative ${pkg.themeBg} ${
                    matchesSilver
                      ? "ring-2 ring-yellow-400/80 shadow-[0_15px_45px_rgba(212,175,55,0.15)]"
                      : "shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
                  } hover:scale-[1.035] hover:-translate-y-2 hover:rotate-[0.5deg] hover:border-zinc-550 transition-all duration-500`}
                >
                  {/* Glass Tag badge */}
                  <div className={`absolute top-3 right-3 px-2 py-0.5 border text-[7.5px] font-mono font-bold tracking-widest uppercase bg-black/85 backdrop-blur-md z-15 ${
                    pkg.id === "starter" ? "border-orange-500/40 text-orange-400" :
                    pkg.id === "standard" ? "border-sky-500/40 text-sky-400" :
                    pkg.id === "silver" ? "border-yellow-500/80 text-[#D4AF37] animate-pulse" :
                    "border-purple-500/50 text-purple-400"
                  }`}>
                    {pkg.badgeText}
                  </div>

                  {/* Card Main info */}
                  <div>
                    {/* Package Aspect Image (Cinema gear / Beautiful Nature) */}
                    <div className="relative h-28 w-full overflow-hidden border border-zinc-900 mb-6 group-hover:border-zinc-800 transition-colors">
                      <img 
                        src={pkg.image} 
                        alt={pkg.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 filter brightness-90 saturate-[1.10]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
                      
                      {/* Interactive Badge Icon bottom left */}
                      <span className="absolute bottom-2 left-2 p-1.5 bg-black/9 guide-icon border border-zinc-850 rounded-none text-[#D4AF37]">
                        {getPackageIcon(pkg.id)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-900/60">
                      <h3 className="font-display font-black text-lg text-white uppercase tracking-widest">
                        {pkg.title}
                      </h3>
                      <span className="font-mono text-[8px] text-zinc-500 font-bold uppercase tracking-widest">
                        PLAN 0{weddingPackages.indexOf(pkg) + 1}
                      </span>
                    </div>

                    <p className="text-zinc-400 text-[11px] font-sans font-light leading-relaxed mb-6 h-10 overflow-hidden">
                      {pkg.description}
                    </p>

                    {/* Price banner with customized active shimmer effect and minor 3D gradient */}
                    <div className="py-3 px-3 border-t border-b border-zinc-900/60 mb-6 bg-black/50 relative overflow-hidden group-hover:border-[#D4AF37]/30 transition-all duration-300">
                      {/* Interactive laser glow line which sweeps across the price on card-hover */}
                      <div className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent skew-x-12 animate-shimmer pointer-events-none" />

                      <span className="block font-sans text-[8px] font-bold uppercase text-zinc-500 tracking-widest group-hover:text-[#D4AF37] transition-all duration-300">Investment Quote</span>
                      <span className={`font-mono text-2xl font-black tracking-tight mt-1 inline-block drop-shadow-[0_2px_8px_rgba(212,175,55,0.15)] group-hover:scale-[1.03] transition-transform duration-350 ${
                        pkg.id === "starter" ? "text-orange-400" :
                        pkg.id === "standard" ? "text-sky-400" :
                        pkg.id === "silver" ? "text-[#D4AF37] drop-shadow-[0_4px_12px_rgba(212,175,55,0.3)]" :
                        "text-purple-400"
                      }`}>
                        {formatPKR(pkg.price)}
                      </span>
                    </div>

                    {/* Features checklist */}
                    <ul className="space-y-3 mb-8">
                      {pkg.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start text-xs text-zinc-300">
                          <span className={`mr-2 font-bold ${
                            pkg.id === "starter" ? "text-orange-400" :
                            pkg.id === "standard" ? "text-sky-400" :
                            pkg.id === "silver" ? "text-[#D4AF37]" :
                            "text-purple-400"
                          }`}>✓</span>
                          <span className="text-zinc-300">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA with distinctive neon colorways */}
                  <button
                    onClick={() => onBookClick(pkg.title)}
                    className={`w-full py-3.5 text-[10px] font-black uppercase tracking-widest transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer rounded-none border ${
                      pkg.id === "starter" ? "bg-orange-600/10 hover:bg-orange-600 hover:text-black border-orange-500/40 text-orange-400" :
                      pkg.id === "standard" ? "bg-sky-600/10 hover:bg-sky-500 hover:text-black border-sky-500/40 text-sky-400" :
                      pkg.id === "silver" ? "bg-[#D4AF37] text-black border-[#D4AF37] font-black hover:bg-[#FFD700] hover:scale-105" :
                      "bg-purple-600/10 hover:bg-purple-600 hover:text-black border-purple-500/40 text-purple-400"
                    }`}
                  >
                    SELECT {pkg.title} PLAN
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: ORGANIZED ADD-ONS & INDIVIDUAL SERVICES */}
        {activeTab === "individual" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 animate-in fade-in slide-in-from-bottom-4 duration-300">
            
            {/* Box 1: Cameraman Services & Specialized Shoots */}
            <div className="space-y-6">
              
              {/* Cameraman Row */}
              <div className="p-6 bg-[#040404] border border-orange-500/20 shadow-[0_8px_30px_rgba(249,115,22,0.05)]">
                <h3 className="font-display font-black text-xs text-white uppercase tracking-widest mb-4 flex items-center justify-between pb-2 border-b border-zinc-900">
                  <div className="flex items-center space-x-2">
                    <Camera className="w-4 h-4 text-orange-400 inline-block" />
                    <span>Cameraman Services (Max 10 Hours)</span>
                  </div>
                  <span className="font-mono text-[8px] text-orange-400 uppercase tracking-widest font-semibold">Standard Crew</span>
                </h3>
                <div className="divide-y divide-zinc-900 text-xs">
                  {cameraServices.map((service, idx) => (
                    <div key={idx} className="flex justify-between py-3.5 hover:bg-zinc-950/40 px-1 transition-colors">
                      <span className="text-zinc-300 font-light">{service.name}</span>
                      <span className="font-mono font-black text-orange-400">{formatPKR(service.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specialized Events */}
              <div className="p-6 bg-[#040404] border border-[#D4AF37]/20 shadow-[0_8px_30px_rgba(212,175,55,0.05)]">
                <h3 className="font-display font-black text-xs text-white uppercase tracking-widest mb-4 flex items-center justify-between pb-2 border-b border-zinc-900">
                  <div className="flex items-center space-x-2">
                    <Sparkle className="w-4 h-4 text-[#D4AF37] inline-block" />
                    <span>Specialized Campaigns & Coverage</span>
                  </div>
                  <span className="font-mono text-[8px] text-[#D4AF37] uppercase tracking-widest font-semibold">Bespoke</span>
                </h3>
                <div className="divide-y divide-zinc-900 text-xs text-zinc-300">
                  {specializedEvents.map((service, idx) => (
                    <div key={idx} className="flex justify-between py-3.5 hover:bg-zinc-950/40 px-1 transition-colors">
                      <span className="text-zinc-300 font-light">{service.name}</span>
                      <span className="font-mono font-black text-[#D4AF37]">{formatPKR(service.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Box 2: Drone & Post Editing Rates */}
            <div className="space-y-6">
              
              {/* Drone Coverage */}
              <div className="p-6 bg-[#040404] border border-sky-500/20 shadow-[0_8px_30px_rgba(14,165,233,0.05)]">
                <h3 className="font-display font-black text-xs text-white uppercase tracking-widest mb-4 flex items-center justify-between pb-2 border-b border-zinc-900">
                  <div className="flex items-center space-x-2">
                    <Plane className="w-4 h-4 text-sky-400 inline-block" />
                    <span>Aerial Drone Cinema Coverage</span>
                  </div>
                  <span className="font-mono text-[8px] text-sky-400 uppercase tracking-widest font-semibold">Air Crew</span>
                </h3>
                <div className="divide-y divide-zinc-900 text-xs">
                  {droneServices.map((service, idx) => (
                    <div key={idx} className="flex justify-between py-3.5 hover:bg-zinc-950/40 px-1 transition-colors">
                      <span className="text-zinc-300 font-light">{service.name}</span>
                      <span className="font-mono font-black text-sky-400">{formatPKR(service.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Post Production Editing */}
              <div className="p-6 bg-[#040404] border border-purple-500/20 shadow-[0_8px_30px_rgba(168,85,247,0.05)]">
                <h3 className="font-display font-black text-xs text-white uppercase tracking-widest mb-4 flex items-center justify-between pb-2 border-b border-zinc-900">
                  <div className="flex items-center space-x-2">
                    <Film className="w-4 h-4 text-purple-400 inline-block" />
                    <span>Post-Production Film Editing</span>
                  </div>
                  <span className="font-mono text-[8px] text-purple-400 uppercase tracking-widest font-semibold">Studio Grade</span>
                </h3>
                <div className="divide-y divide-zinc-900 text-xs">
                  {editingServices.map((service, idx) => (
                    <div key={idx} className="flex justify-between py-3.5 hover:bg-zinc-950/40 px-1 transition-colors">
                      <span className="text-zinc-300 font-light">{service.name}</span>
                      <span className="font-mono font-black text-purple-400">{formatPKR(service.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instant consult booking notice */}
              <div className="p-5 bg-[#080808] border border-dashed border-zinc-800 text-[11px] text-zinc-400 tracking-wide leading-relaxed flex items-start space-x-3">
                <Info className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                <span>
                  All services can be bundled together for customized schedules. Contact producer Shakeel Bhatti to construct a custom production crew suitable for your scale.
                </span>
              </div>

            </div>

          </div>
        )}

        {/* Dynamic Download PDF Panel links to Supabase Storage dynamically */}
        <div id="rate-card-download" className="p-8 bg-gradient-to-r from-zinc-950 via-[#0e0702] to-zinc-950 border border-orange-500/20 flex flex-col md:flex-row items-center justify-between pointer-events-auto shadow-[0_15px_40px_rgba(249,115,22,0.05)]">
          <div className="max-w-xl text-center md:text-left mb-6 md:mb-0">
            <span className="px-2.5 py-0.5 bg-black border border-zinc-800 text-[8px] font-sans font-bold text-[#D4AF37] uppercase tracking-widest">
              Comprehensive PDF Document
            </span>
            <h3 className="font-display font-extrabold text-xl text-white uppercase tracking-wider mt-3">
              Download Official Complete Rate Card PDF
            </h3>
            <p className="text-zinc-400 text-xs font-light mt-2 leading-relaxed">
              Retrieve full lists of professional cameras, lens assets, transport adjustments, and day-rate allowances across Pakistan.
              {rateCard.updatedAt && (
                <span> Last Active Refresh: <span className="font-mono font-semibold text-zinc-300">{new Date(rateCard.updatedAt).toLocaleDateString()}</span>.</span>
              )}
            </p>
          </div>

          <a
            href={rateCard.url}
            download="Shakeel_Bhatti_Films_Rate_Card.pdf"
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-2.5 px-6 py-4 bg-gradient-to-r from-[#D4AF37] to-[#f97316] text-black hover:scale-105 font-bold uppercase text-xs tracking-widest transition-all duration-300 shadow-[0_5px_15px_rgba(249,115,22,0.2)]"
          >
            <Download className="w-4 h-4" />
            <span>Download Rate Card</span>
          </a>
        </div>

      </div>
    </section>
  );
}
