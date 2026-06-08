import { useState } from "react";
import { VideoEntry } from "../types";
import { Play, Film, X, Disc, ExternalLink, Calendar } from "lucide-react";

interface PortfolioProps {
  videos: VideoEntry[];
}

export default function Portfolio({ videos }: PortfolioProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedVideo, setSelectedVideo] = useState<VideoEntry | null>(null);

  // Categories EXACTLY as specified by user requirements
  const categories = ["All", "Commercials", "Wedding Cinematography", "Music Videos", "Event Coverage"];

  const filteredVideos = activeCategory === "All"
    ? videos
    : videos.filter(video => {
        const cat = (video.category || "").toLowerCase();
        const active = activeCategory.toLowerCase();
        if (active.includes("music") && cat.includes("music")) return true;
        if (active.includes("event") && cat.includes("event")) return true;
        if (active.includes("wedding") && cat.includes("wedding")) return true;
        return cat === active;
      });

  // Helper to extract clean Youtube video high-res thumbnail
  const getThumbnail = (video: VideoEntry) => {
    try {
      if (video.thumbnailUrl) {
        return video.thumbnailUrl;
      }
      if (video.url.includes("drive.google.com")) {
        if (video.category?.toLowerCase().includes("wedding")) {
          // Premium cinematic wedding couples image for Google Drive wedding reels
          return "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800";
        }
        if (video.category?.toLowerCase().includes("music")) {
          // Unsplash music microphone showcase
          return "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800";
        }
        // Cinematic camera rig photo for commercial and corporate reels
        return "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=800";
      }
      if (video.url.includes("youtube.com/embed/")) {
        const id = video.url.split("youtube.com/embed/")[1]?.split("?")[0];
        if (id) return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
      } else if (video.url.includes("youtube.com/watch?v=")) {
        const id = video.url.split("watch?v=")[1]?.split("&")[0];
        if (id) return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
      } else if (video.url.includes("youtu.be/")) {
        const id = video.url.split("youtu.be/")[1]?.split("?")[0];
        if (id) return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
      }
    } catch (e) {
      console.warn("Error parsing thumbnail:", e);
    }
    // General cinematic camera workspace thumbnail fallback
    return "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=800";
  };

  // Helper to get safe Embeddable URL
  const getEmbedUrl = (url: string) => {
    try {
      if (url.includes("drive.google.com")) {
        const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
          return `https://drive.google.com/file/d/${match[1]}/preview`;
        }
      }
      if (url.includes("youtube.com/embed/")) {
        return url;
      }
      if (url.includes("youtube.com/watch?v=")) {
        const id = url.split("watch?v=")[1]?.split("&")[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      if (url.includes("youtu.be/")) {
        const id = url.split("youtu.be/")[1]?.split("?")[0];
        return `https://www.youtube.com/embed/${id}`;
      }
    } catch (e) {
      console.warn("Embed URL parse error:", e);
    }
    return url;
  };

  return (
    <section id="portfolio" className="py-24 bg-black border-t border-zinc-900 relative">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none select-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none select-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Visual Title */}
        <div className="text-center md:text-left md:flex md:items-end md:justify-between mb-16 space-y-4 md:space-y-0">
          <div className="max-w-xl">
            <div className="flex items-center justify-center md:justify-start space-x-2 text-[#D4AF37] mb-3 font-sans text-xs tracking-[0.3em] font-bold uppercase">
              <span className="h-1.5 w-1.5 bg-[#D4AF37] animate-pulse" />
              <span>Cinematic Portfolio</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white uppercase select-none">
              DYNAMIC <span className="amber-gradient">Masterpieces</span>
            </h2>
            <p className="mt-4 font-sans text-xs sm:text-sm text-zinc-400 font-light tracking-wide">
              Explore our catalogue of elite productions, luxury reels, commercials, and timeless wedding documentaries captured dynamically across Sindh.
            </p>
          </div>

          {/* Navigation Filter Tabs */}
          <div className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-2 border-b border-zinc-900 pb-2">
            {categories.map((cat) => (
              <button
                id={`cat-tab-${cat.replace(/\s+/g, '-').toLowerCase()}`}
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`py-2 text-[10px] font-bold uppercase tracking-widest font-sans transition-all duration-300 cursor-pointer border-b ${
                  activeCategory === cat
                    ? "border-[#D4AF37] text-white"
                    : "border-transparent text-zinc-500 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Empty / Real Portfolio Video Grid */}
        {filteredVideos.length === 0 ? (
          <div className="py-20 text-center border border-zinc-900 bg-[#040404]/50">
            <Film className="w-12 h-12 mx-auto text-zinc-800 mb-4 animate-pulse" />
            <p className="text-zinc-500 font-mono text-xs tracking-widest uppercase">
              No productions listed under "{activeCategory}" yet
            </p>
            <p className="text-zinc-650 font-sans text-[11px] mt-1">
              Log in to the control portal to easily add dynamic video URLs!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => (
              <div
                id={`portfolio-card-${video.id}`}
                key={video.id}
                onClick={() => setSelectedVideo(video)}
                className="group relative cursor-pointer overflow-hidden border border-zinc-900 bg-[#040404] hover:border-[#D4AF37]/50 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg hover:shadow-[#D4AF37]/5"
              >
                {/* Image Poster/Thumbnail */}
                <div className="relative aspect-video overflow-hidden bg-black">
                  <img
                    src={getThumbnail(video)}
                    alt={video.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-100"
                  />
                  {/* Category badge */}
                  <div className="absolute top-3 left-3 px-2.5 py-0.5 bg-black/90 backdrop-blur-md text-[8px] tracking-widest uppercase text-[#D4AF37] font-sans font-bold border border-zinc-800">
                    {video.category || "General"}
                  </div>

                  {/* Play Hover Overlay Effect */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 z-10">
                    <div className="w-11 h-11 rounded-full border border-[#D4AF37] bg-black/80 flex items-center justify-center transform scale-90 group-hover:scale-100 transition-all duration-300">
                      <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[7px] border-l-[#D4AF37] border-b-[4px] border-b-transparent ml-0.5" />
                    </div>
                  </div>
                </div>

                {/* Video Info Details */}
                <div className="p-5 flex flex-col justify-between min-h-[140px]">
                  <div>
                    <span className="font-sans text-[8px] tracking-widest text-[#D4AF37]/85 uppercase block mb-1 font-bold">
                      {video.client || "SBF PRODUCTION"}
                    </span>
                    <h3 className="font-display font-medium text-base text-zinc-100 group-hover:text-[#D4AF37] transition-colors uppercase tracking-widest line-clamp-1">
                      {video.title}
                    </h3>
                    <p className="mt-2 text-zinc-500 text-xs font-light line-clamp-3 leading-relaxed">
                      {video.description || "Premium cinematography showcase detailing rich narratives, balance, and fine color adjustments."}
                    </p>
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-4 pt-3 border-t border-zinc-950 flex items-center justify-between">
                    <span className="font-mono text-[8px] text-zinc-700 uppercase tracking-wide">ID: SBF-{video.id.toUpperCase()}</span>
                    <span className="flex items-center space-x-1 font-sans text-[9px] text-[#D4AF37] uppercase font-bold tracking-widest group-hover:text-white transition-colors">
                      <span>Watch Reel</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LIGHTBOX MODAL */}
        {selectedVideo && (
          <div id="video-lightbox" className="fixed inset-0 bg-black/98 backdrop-blur-lg z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="relative w-full max-w-5xl bg-black border border-zinc-900 shadow-2xl overflow-hidden my-4 animate-in fade-in zoom-in-95 duration-200">
              {/* Close Button in corner */}
              <button
                id="lightbox-close-btn"
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 z-50 w-9 h-9 bg-black border border-[#D4AF37] text-white hover:bg-[#D4AF37] hover:text-black flex items-center justify-center transition-all duration-200 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-3">
                {/* Left side: Embedded Video Player */}
                <div className="lg:col-span-2 relative aspect-video bg-black flex items-center">
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src={`${getEmbedUrl(selectedVideo.url)}?autoplay=1&rel=0`}
                    title={selectedVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>

                {/* Right side: Film Metadata Panel */}
                <div className="p-6 sm:p-8 flex flex-col justify-between bg-black border-t lg:border-t-0 lg:border-l border-zinc-900">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-2.5 py-0.5 bg-black border border-zinc-850 text-[8px] tracking-widest uppercase text-[#D4AF37] font-sans font-bold">
                        {selectedVideo.category || "Showcase"}
                      </span>
                      <span className="font-mono text-[8px] text-zinc-600">SBF-{selectedVideo.id.toUpperCase()}</span>
                    </div>

                    <h3 className="font-display font-medium text-lg text-white uppercase tracking-wider leading-tight">
                      {selectedVideo.title}
                    </h3>

                    {/* Client Metadata block */}
                    <div className="mt-4 p-3 bg-black border border-zinc-900 flex items-center space-x-3">
                      <div className="p-2 bg-[#D4AF37]/10 text-[#D4AF37]">
                        <Disc className="w-4 h-4 animate-spin-slow" />
                      </div>
                      <div>
                        <span className="block text-[8px] font-sans font-bold uppercase text-zinc-500">CLIENT ASSOCIATE</span>
                        <span className="block text-xs font-semibold text-zinc-300">{selectedVideo.client || "SBF Studios"}</span>
                      </div>
                    </div>

                    {/* Description text */}
                    <div className="mt-6">
                      <span className="block text-[8px] font-sans font-bold uppercase tracking-widest text-[#D4AF37] mb-2">Director's Treatment</span>
                      <p className="text-zinc-400 text-xs font-light leading-relaxed">
                        {selectedVideo.description || "An exclusive production captured meticulously with industry standard rigs and professional grade color pipelines. For detailed enquiries, coordinate with the Hyderabad office team."}
                      </p>
                    </div>
                  </div>

                  {/* Base Call-to-Book metadata */}
                  <div className="mt-8 pt-6 border-t border-zinc-900 flex items-center justify-between">
                    <div>
                      <span className="block text-[8px] font-sans font-bold text-[#D4AF37] uppercase">Headquarters</span>
                      <span className="block text-xs text-white">Hyderabad, Sindh</span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedVideo(null);
                        const contactEl = document.getElementById("contact");
                        if (contactEl) {
                          contactEl.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      className="px-4 py-2 bg-transparent border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black transition-all text-xs uppercase font-bold tracking-widest cursor-pointer"
                    >
                      Book Team
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
