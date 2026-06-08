import React, { useState } from "react";
import { Play, Calendar, FileDown, ArrowDown, Camera, Sparkles, Sliders, Laptop, Disc, Cpu, Eye, Compass } from "lucide-react";

interface HeroProps {
  onExploreClick: () => void;
  onBookClick: () => void;
  rateCardUrl: string;
}

export default function Hero({ onExploreClick, onBookClick, rateCardUrl }: HeroProps) {
  // 3D coordinate states for physical lens model tilt rotation
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [activeFocal, setActiveFocal] = useState<35 | 50 | 85>(35);
  const [apertureSize, setApertureSize] = useState<number>(1.4);
  const [lensHovered, setLensHovered] = useState<boolean>(false);

  // Mouse move handler simulating 3D parallax on active container
  const handleLensMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;
    
    // Divide and cap to safe angles (-20 to +20 degrees)
    const degX = -(mouseY / (height / 2)) * 18;
    const degY = (mouseX / (width / 2)) * 18;
    
    setRotation({ x: degX, y: degY });
  };

  const handleLensMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
    setLensHovered(false);
  };
  return (
    <div id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black select-none pt-24 lg:pt-16">
      
      {/* Colorful Backlighting Spotlights - teal, amber, magenta highlights */}
      <div className="absolute top-10 left-10 w-[400px] h-[400px] bg-teal-500/10 blur-[120px] rounded-full animate-pulse pointer-events-none" />
      <div className="absolute bottom-20 right-20 w-[550px] h-[550px] bg-orange-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] right-[10%] w-[350px] h-[350px] bg-purple-600/10 blur-[110px] rounded-full pointer-events-none" />

      {/* Video Background Layer with subtle opacity */}
      <div className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-25 scale-105 filter brightness-[0.2] contrast-[1.15]"
          poster="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1920"
        >
          <source
            src="https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c054273b9e28edcc2a4a8553&profile_id=139&oauth2_token_id=57447761"
            type="video/mp4"
          />
          <source 
            src="https://assets.mixkit.co/videos/preview/mixkit-cinematographer-working-with-a-professional-camera-34421-large.mp4" 
            type="video/mp4" 
          />
        </video>
        {/* Dark linear gradient filters */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black z-10" />
      </div>

      {/* Main Grid Wrapper */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-20 w-full py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: Striking Typography & Color accents */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6">
            
            {/* Subtitle Accent with multi-color dynamic chip */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-zinc-950/90 border border-zinc-800 rounded-none">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f97316] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4AF37]"></span>
              </span>
              <span className="font-mono text-[9px] tracking-[0.25em] font-black uppercase text-zinc-300">
                NOW LIVE <span className="text-[#D4AF37]">•</span> BOOKING 2026 CAMPAIGNS
              </span>
            </div>

            {/* Brand Main Title - Colorful visual weight */}
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-7xl font-black text-white tracking-wider leading-none uppercase">
              SHAKEEL BHATTI <br />
              <span className="bg-gradient-to-r from-[#D4AF37] via-[#f97316] to-[#14b8a6] bg-clip-text text-transparent filter drop-shadow-[0_2px_15px_rgba(249,115,22,0.2)] font-black">
                FILMS
              </span>
            </h1>

            {/* Outstanding taglines with dual highlight colors */}
            <p className="font-display text-xs sm:text-sm tracking-[0.25em] text-zinc-100 font-extrabold uppercase bg-black/40 py-1 px-2 border-l-2 border-[#f97316]">
              WE DON'T JUST CAPTURE MOMENTS, WE TELL YOUR STORY FOREVER
            </p>

            <p className="font-sans text-xs sm:text-sm text-zinc-400 font-light tracking-wide max-w-2xl leading-relaxed">
              Crafting premium high-contrast cinematic chronicles with high-fidelity production values. Cinematic gear mastery customized for elite events and commercials. Based in Hyderabad, Sindh.
            </p>

            {/* Creative feature chips with colorful border accents */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2.5 max-w-xl">
              {[
                { name: "RED/Arri Cinema Gear", color: "border-orange-500/30 text-orange-400 bg-orange-950/10" },
                { name: "Misty Nature Moods", color: "border-teal-500/30 text-teal-400 bg-teal-950/10" },
                { name: "High-Alt Drone Shoots", color: "border-yellow-500/30 text-yellow-400 bg-yellow-950/10" },
                { name: "1080p Ultra Framing", color: "border-purple-500/30 text-purple-400 bg-purple-950/10" }
              ].map((chip) => (
                <span
                  key={chip.name}
                  className={`px-3 py-1 text-[8px] font-mono uppercase tracking-widest border font-semibold ${chip.color}`}
                >
                  {chip.name}
                </span>
              ))}
            </div>

            {/* CTA action buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto pt-4">
              <button
                id="hero-explore-cta"
                onClick={onExploreClick}
                className="group relative flex items-center justify-center space-x-2.5 w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#D4AF37] to-[#f97316] hover:from-[#FFD700] hover:to-[#ffedd5] text-black hover:scale-[1.03] transition-all duration-300 font-extrabold text-[10px] tracking-[0.2em] cursor-pointer uppercase font-sans border-0 shadow-[0_5px_15px_rgba(249,115,22,0.25)]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>View Masterpieces</span>
              </button>

              <button
                id="hero-book-cta"
                onClick={onBookClick}
                className="flex items-center justify-center space-x-2.5 w-full sm:w-auto px-8 py-4 border border-zinc-800 bg-transparent text-zinc-300 font-extrabold text-[10px] tracking-[0.2em] transition-all duration-300 hover:border-[#14b8a6] hover:text-[#14b8a6] hover:bg-teal-950/10 cursor-pointer uppercase"
              >
                <Calendar className="w-3.5 h-3.5 text-[#14b8a6]" />
                <span>Reserve Crew</span>
              </button>
            </div>

            {/* Custom Rate Card PDF downloadable button */}
            <div className="pt-2 w-full sm:w-auto">
              <a
                id="hero-download-ratecard"
                href={rateCardUrl}
                download="Shakeel_Bhatti_Films_Rate_Card.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2.5 py-2.5 px-6 bg-[#040404] border border-zinc-900 text-[9.5px] font-bold text-[#D4AF37] hover:text-[#14b8a6] hover:border-[#14b8a6] tracking-widest uppercase transition-all duration-300 rounded-none shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
              >
                <FileDown className="w-4 h-4 text-[#D4AF37] group-hover:text-[#14b8a6]" />
                <span>Download Rate Card (PDF Direct)</span>
              </a>
            </div>

          </div>

          {/* RIGHT COLUMN: 3D Interactive Anamorphic Lens & Holographic HUD Console */}
          <div className="lg:col-span-5 w-full relative pt-6 lg:pt-0">
            {/* Ambient gold backing glow */}
            <div className="absolute inset-x-0 -top-10 -bottom-10 bg-gradient-to-tr from-[#D4AF37]/10 via-amber-500/5 to-cyan-500/10 blur-2xl pointer-events-none" />

            {/* Interactive 3D Card Container */}
            <div
              onMouseMove={handleLensMouseMove}
              onMouseLeave={handleLensMouseLeave}
              onMouseEnter={() => setLensHovered(true)}
              style={{
                transform: `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(1.02, 1.02, 1.02)`,
                transition: "transform 0.1s ease-out"
              }}
              className="relative w-full bg-[#030303] border border-zinc-855 p-6 shadow-[0_15px_45px_rgba(212,175,55,0.08)] select-none rounded-none overflow-hidden group cursor-crosshair"
            >
              {/* Outer decorative corner crosshairs */}
              <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-[#D4AF37]/40 pointer-events-none" />
              <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-[#D4AF37]/40 pointer-events-none" />
              <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-[#D4AF37]/40 pointer-events-none" />
              <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-[#D4AF37]/40 pointer-events-none" />

              {/* Holographic Header HUD ribbon */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-900 mb-5">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest font-black">SBF_OPTICS_HUD</span>
                </div>
                <div className="flex items-center space-x-1 font-mono text-[8.5px] text-[#D4AF37] font-bold">
                  <Compass className="w-3 h-3 animate-spin duration-1000" />
                  <span>3D LENS ACCELERANCE: READY</span>
                </div>
              </div>

              {/* Main Physical 3D Lens Core */}
              <div className="relative aspect-square w-full rounded-full border-4 border-zinc-900 bg-gradient-to-br from-zinc-950 via-[#070707] to-zinc-950 flex items-center justify-center overflow-hidden my-4 shadow-[inset_0_0_50px_rgba(0,0,0,0.95)]">
                {/* Simulated Glass reflex reflections (Multi-coated optical layers) */}
                <div className="absolute inset-2 rounded-full border border-teal-500/15 pointer-events-none z-10" />
                <div className="absolute inset-5 rounded-full border border-[#D4AF37]/15 pointer-events-none z-10" />
                <div className="absolute inset-10 rounded-full border border-cyan-500/10 pointer-events-none z-10" />
                
                {/* 3D Focal Ring indicator that slightly moves with coordinates */}
                <div 
                  style={{
                    transform: `translate3d(${rotation.y * -0.5}px, ${rotation.x * -0.5}px, 0)`,
                  }}
                  className="absolute inset-12 rounded-full border border-[#D4AF37]/30 bg-gradient-to-tr from-cyan-900/10 via-[#D4AF37]/5 to-[#f97316]/10 flex items-center justify-center transition-all duration-300"
                >
                  {/* Dynamic rotating reflex glare */}
                  <div 
                    style={{
                      transform: `rotate(${rotation.y * 5}deg)`,
                      opacity: lensHovered ? 0.7 : 0.3
                    }}
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/15 to-[#D4AF37]/20 pointer-events-none rounded-full transition-opacity duration-300"
                  />

                  {/* Aperture Iris blades simulation (Contracts/expands based on apertureSize value) */}
                  <div 
                    style={{
                      transform: `scale(${1 - (apertureSize - 1.2) * 0.12}) rotate(${rotation.y * 2}deg)`,
                    }}
                    className="w-40 h-40 rounded-full border-2 border-dashed border-[#D4AF37]/20 flex items-center justify-center relative transition-all duration-300 shadow-[0_0_20px_rgba(212,175,55,0.05)]"
                  >
                    {/* Centered Golden Reflex Ring representing camera sensor focus point */}
                    <div className="w-16 h-16 rounded-full border-2 border-amber-500/40 bg-zinc-950/80 flex flex-col items-center justify-center p-1.5 shadow-[inset_0_0_15px_rgba(249,115,22,0.15)] relative">
                      <Camera className="w-5 h-5 text-[#D4AF37] animate-pulse" />
                      <span className="text-[7px] font-mono text-[#D4AF37] font-semibold tracking-widest mt-0.5">T/{apertureSize}</span>

                      {/* Moving laser target overlays */}
                      <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-500/25 pointer-events-none" />
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-500/25 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Live cinematic backing visuals depicting actual filming preview scale */}
                <img
                  src="https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&q=80&w=600"
                  alt="Epic Film Visual Frame"
                  className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30 pointer-events-none"
                  referrerPolicy="no-referrer"
                />

                {/* Holographic grid lines and circular scale coordinates */}
                <div className="absolute inset-0 border border-[#D4AF37]/5 pointer-events-none flex items-center justify-center">
                  <div className="w-[85%] h-[85%] rounded-full border border-dashed border-[#D4AF37]/4 pointer-events-none" />
                  <div className="w-[50%] h-[50%] rounded-full border border-dashed border-[#D4AF37]/4 pointer-events-none" />
                </div>
              </div>

              {/* Dynamic Interactive Optical controls */}
              <div className="mt-4 pt-4 border-t border-zinc-900 space-y-4">
                
                {/* Calibration 1: Interactive Focal Selection */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest font-black flex items-center">
                      <Disc className="w-3.5 h-3.5 text-[#D4AF37] mr-1.5" />
                      3D PRIME FOCUS CALIBRATOR
                    </span>
                    <span className="font-mono text-[9px] text-[#D4AF37] tracking-wider font-extrabold">{activeFocal}mm Cinematic</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {([35, 50, 85] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => {
                          setActiveFocal(f);
                          // Assign a distinct aperture pattern based on choice for dynamic visual feedbacks
                          if (f === 35) setApertureSize(1.4);
                          if (f === 50) setApertureSize(1.8);
                          if (f === 85) setApertureSize(2.8);
                        }}
                        className={`py-2 px-3 border text-[9px] font-mono font-bold tracking-widest uppercase transition-all duration-300 rounded-none cursor-pointer ${
                          activeFocal === f
                            ? "bg-[#D4AF37] text-black border-[#D4AF37]"
                            : "bg-transparent text-zinc-400 border-zinc-900 hover:text-white hover:border-zinc-700"
                        }`}
                      >
                        {f}mm Prime
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calibration 2: Aperture / Iris scale control */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest font-black flex items-center">
                      <Sliders className="w-3.5 h-3.5 text-cyan-400 mr-1.5" />
                      T-STOP DEPTH (IRIS BLADES)
                    </span>
                    <span className="font-mono text-[9.5px] text-zinc-200 font-extrabold">t / {apertureSize}</span>
                  </div>
                  <input
                    type="range"
                    min="1.2"
                    max="5.6"
                    step="0.2"
                    value={apertureSize}
                    onChange={(e) => setApertureSize(parseFloat(e.target.value))}
                    className="w-full accent-[#D4AF37] cursor-ew-resize bg-zinc-900 h-1 outline-none"
                  />
                  <div className="flex justify-between text-[7px] font-mono text-zinc-600 mt-1 uppercase">
                    <span>Ultra bokeh (t/1.2)</span>
                    <span>T-Stop scale</span>
                    <span>Deep crisp (t/5.6)</span>
                  </div>
                </div>

                {/* Real-time Telemetry values info row */}
                <div className="p-3 bg-zinc-950/60 border border-zinc-900 flex justify-between items-center text-[7.5px] font-mono text-zinc-500 uppercase">
                  <span className="flex items-center"><Cpu className="w-3 h-3 text-emerald-400 mr-1" /> FRAME RESOLUTION: 8K RED</span>
                  <span className="flex items-center"><Eye className="w-3 h-3 text-emerald-400 mr-1" /> MOTION ANAMORPHIC: ACCLAIMED</span>
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Ambient Arrow indicator */}
        <div className="hidden lg:flex flex-col items-center mt-8">
          <span className="font-mono text-[8px] tracking-[0.4em] text-zinc-500 uppercase select-none mb-1">
            Explore Reel
          </span>
          <button 
            onClick={onExploreClick}
            className="flex items-center justify-center w-7 h-7 rounded-none border border-zinc-800 hover:border-[#D4AF37] transition-colors animate-bounce cursor-pointer group bg-black/40"
          >
            <ArrowDown className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#D4AF37]" />
          </button>
        </div>

      </div>
    </div>
  );
}
