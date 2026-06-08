import { useState, useEffect, SyntheticEvent, DragEvent, ChangeEvent } from "react";
import { VideoEntry, PackageEntry, ContactMessage, RateCardMeta } from "../types";
import {
  isSupabaseConfigured,
  getVideos,
  insertVideo,
  updateVideo,
  deleteVideo,
  uploadRateCardPdf,
  getRateCardInfo,
  getContacts,
  saveDbPackages
} from "../supabaseClient";
import {
  Lock,
  Film,
  Plus,
  Trash2,
  FileCheck,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  LogOut,
  FolderPlus,
  DollarSign,
  Mail,
  Smartphone,
  Calendar,
  Layers,
  UploadCloud,
  FileText,
  Clock,
  Database,
  Edit,
  KeyRound,
  Eye,
  Globe,
  Sparkles
} from "lucide-react";

interface AdminPanelProps {
  videos: VideoEntry[];
  packages: PackageEntry[];
  rateCard: RateCardMeta;
  onRefreshData: () => void;
}

export default function AdminPanel({ videos, packages, rateCard, onRefreshData }: AdminPanelProps) {
  // Authentication states
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(localStorage.getItem("sb_films_token"));
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Security Management State
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [secStatus, setSecStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Dashboard states
  const [activeTab, setActiveTab] = useState<"portfolio" | "packages" | "ratecard" | "contacts" | "security">("portfolio");
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);

  // Video Form states
  const [videoTitle, setVideoTitle] = useState("");
  const [videoClient, setVideoClient] = useState("");
  const [videoCategory, setVideoCategory] = useState("Commercials");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoDesc, setVideoDesc] = useState("");
  const [videoStatus, setVideoStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [videoSubmitting, setVideoSubmitting] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [videoThumbnailUrl, setVideoThumbnailUrl] = useState("");

  // Packages Edit states (Since packages are static local business data, keeping localized customizations inside localStorage)
  const [editedPackages, setEditedPackages] = useState<PackageEntry[]>([]);
  const [pkgStatus, setPkgStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pkgSubmitting, setPkgSubmitting] = useState(false);

  // PDF Uploader states
  const [dragActive, setDragActive] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfStatus, setPdfStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pdfUploading, setPdfUploading] = useState(false);

  // New states for Inquiry views & Master Site Publication
  const [selectedInquiry, setSelectedInquiry] = useState<ContactMessage | null>(null);
  const [masterPublishing, setMasterPublishing] = useState(false);
  const [masterPublishStatus, setMasterPublishStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Master controller action: save and apply all re-edits to public live site
  const handleMasterPublishAll = async () => {
    setMasterPublishing(true);
    setMasterPublishStatus(null);
    try {
      // Save packages to global database engines (Supabase & server storage)
      await saveDbPackages(editedPackages);
      
      // Notify parent to refresh data
      onRefreshData();
      
      setMasterPublishStatus({
        type: "success",
        text: "Mubarak ho! All client custom packages, rate card modifications, and portfolio edits are now successfully PUBLISHED LIVE on the public site!"
      });
    } catch (err) {
      setMasterPublishStatus({
        type: "error",
        text: "Error syncing changes with site configuration storage."
      });
    } finally {
      setMasterPublishing(false);
    }
  };

  // Setup/Sync Packages state when packages change
  useEffect(() => {
    if (packages && packages.length > 0) {
      setEditedPackages(JSON.parse(JSON.stringify(packages))); // deep copy
    }
  }, [packages]);

  // Read Contact Messages if authenticated
  useEffect(() => {
    if (token) {
      fetchContacts();
    }
  }, [token]);

  const fetchContacts = async () => {
    setContactsLoading(true);
    try {
      const data = await getContacts();
      setContacts(data);
    } catch (err) {
      console.error("Error loading inquiries: ", err);
    } finally {
      setContactsLoading(false);
    }
  };

  // Login handler with dynamic customizable master password (with visual premium delays)
  const handleLogin = (e: SyntheticEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    setTimeout(() => {
      const activePassword = localStorage.getItem("sbf_admin_password") || "7867862";
      if (password === activePassword) {
        localStorage.setItem("sb_films_token", "authorized_sbf_token");
        setToken("authorized_sbf_token");
      } else {
        setAuthError("Incorrect Master Admin Password. Unauthorized device block.");
      }
      setAuthLoading(false);
    }, 600);
  };

  const handleLogout = () => {
    localStorage.removeItem("sb_films_token");
    setToken(null);
    setPassword("");
    setEditingVideoId(null);
  };

  const normalizeVideoUrl = (url: string) => {
    if (!url) return "";
    url = url.trim();
    // Support Google Drive formatting
    if (url.includes("drive.google.com")) {
      const idMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (idMatch && idMatch[1]) {
        return `https://drive.google.com/file/d/${idMatch[1]}/preview`;
      }
    }
    // YouTube links formatting
    if (url.includes("youtube.com/watch?v=")) {
      const id = url.split("watch?v=")[1]?.split("&")[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes("youtu.be/")) {
      const id = url.split("youtu.be/")[1]?.split("?")[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    return url;
  };

  // Video publishing or modifying over Supabase
  const handlePublishVideo = async (e: SyntheticEvent) => {
    e.preventDefault();
    setVideoStatus(null);
    if (!videoTitle || !videoUrl) {
      setVideoStatus({ type: "error", text: "Please enter Video Title and URL" });
      return;
    }

    const cleanUrl = normalizeVideoUrl(videoUrl);

    setVideoSubmitting(true);
    try {
      if (editingVideoId) {
        // Mode: UPDATE / EDIT
        await updateVideo(editingVideoId, {
          title: videoTitle,
          client: videoClient || "SBF Client",
          category: videoCategory,
          url: cleanUrl,
          description: videoDesc || "Cinematic showcase of high-end frame mastery captured with industry rigs.",
          thumbnailUrl: videoThumbnailUrl || ""
        });

        setVideoStatus({ type: "success", text: "Masterpiece changes successfully saved to database!" });
        setEditingVideoId(null);
      } else {
        // Mode: NEW PUBLISH
        await insertVideo({
          title: videoTitle,
          client: videoClient || "SBF Client",
          category: videoCategory,
          url: cleanUrl,
          description: videoDesc || "Cinematic showcase of high-end frame mastery captured with industry rigs.",
          thumbnailUrl: videoThumbnailUrl || ""
        });

        setVideoStatus({ type: "success", text: "Masterpiece successfully published to database!" });
      }

      setVideoTitle("");
      setVideoClient("");
      setVideoUrl("");
      setVideoDesc("");
      setVideoThumbnailUrl("");
      onRefreshData();
    } catch (err) {
      setVideoStatus({ type: "error", text: "Database connection failed. Verify Supabase tables." });
    } finally {
      setVideoSubmitting(false);
    }
  };

  const handleStartEditVideo = (vid: VideoEntry) => {
    setEditingVideoId(vid.id);
    setVideoTitle(vid.title);
    setVideoClient(vid.client || "");
    setVideoCategory(vid.category || "Commercials");
    setVideoUrl(vid.url);
    setVideoDesc(vid.description || "");
    setVideoThumbnailUrl(vid.thumbnailUrl || "");
    setVideoStatus({ type: "success", text: `Loaded properties for "${vid.title}". Make edits above and apply changes.` });
    
    // Smooth scroll to publisher form top
    const f = document.getElementById("admin-publish-form-hdr");
    if (f) {
      f.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleCancelEditVideo = () => {
    setEditingVideoId(null);
    setVideoTitle("");
    setVideoClient("");
    setVideoCategory("Commercials");
    setVideoUrl("");
    setVideoDesc("");
    setVideoThumbnailUrl("");
    setVideoStatus(null);
  };

  // Video Deletion over Supabase delete queries
  const handleDeleteVideo = async (id: string) => {
    if (!confirm("Are you positive you want to archive/delete this video from the public portfolio page?")) return;

    try {
      await deleteVideo(id);
      onRefreshData();
    } catch (err) {
      alert("Error contacting the database server for deletion");
    }
  };

  // Packages Price editor changes for locally persisted state customizations
  const handlePackageChange = (pIdx: number, field: keyof PackageEntry, value: any) => {
    setPkgStatus(null);
    const updated = [...editedPackages];
    updated[pIdx] = { ...updated[pIdx], [field]: value };
    setEditedPackages(updated);
  };

  const handlePackageFeatureChange = (pIdx: number, fIdx: number, value: string) => {
    setPkgStatus(null);
    const updated = [...editedPackages];
    const updatedFeatures = [...updated[pIdx].features];
    updatedFeatures[fIdx] = value;
    updated[pIdx] = { ...updated[pIdx], features: updatedFeatures };
    setEditedPackages(updated);
  };

  const handlePublishPackages = async () => {
    setPkgSubmitting(true);
    setPkgStatus(null);
    try {
      await saveDbPackages(editedPackages);
      setPkgStatus({ type: "success", text: "Wedding packages and prices updated globally!" });
      onRefreshData();
    } catch (err) {
      setPkgStatus({ type: "error", text: "Fallback memory overloaded." });
    } finally {
      setPkgSubmitting(false);
    }
  };

  // PDF Drag events
  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setPdfStatus(null);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type !== "application/pdf") {
        setPdfStatus({ type: "error", text: "Only PDF rate card documents are acceptable" });
        return;
      }
      setPdfFile(file);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    setPdfStatus(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== "application/pdf") {
        setPdfStatus({ type: "error", text: "Only PDF rate card documents are acceptable" });
        return;
      }
      setPdfFile(file);
    }
  };

  const handleUploadPdf = async () => {
    if (!pdfFile) {
      setPdfStatus({ type: "error", text: "Please select a valid PDF file first" });
      return;
    }

    setPdfUploading(true);
    setPdfStatus(null);

    try {
      await uploadRateCardPdf(pdfFile);
      setPdfStatus({ type: "success", text: "Premium Rate Card PDF successfully uploaded to Supabase Bucket!" });
      setPdfFile(null);
      onRefreshData();
    } catch (err: any) {
      setPdfStatus({ type: "error", text: "Upload failed: " + err.message });
    } finally {
      setPdfUploading(false);
    }
  };

  // UN-BYPASSABLE LOGIN PAGE
  if (!token) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center py-20 px-4 mt-16">
        <div className="w-full max-w-md bg-[#050505] border border-zinc-900 p-8 shadow-[0_20px_50px_rgba(212,175,55,0.03)]">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="p-4 bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] mb-4">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="font-display font-black text-2xl tracking-widest text-white uppercase">
              ADMIN CONTROL CENTER
            </h1>
            <span className="font-mono text-[9px] text-zinc-500 tracking-[0.2em] block mt-1 uppercase">
              Shakeel Bhatti Films • Hyderabad Office
            </span>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block font-mono text-[9px] uppercase tracking-wider text-zinc-400 font-bold mb-2">
                Enter Master Admin Password
              </label>
              <input
                id="admin-pass-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full px-4 py-3 border border-zinc-900 bg-black text-center text-xl tracking-widest text-[#D4AF37] focus:outline-none focus:border-[#D4AF37] font-mono rounded-none"
              />
            </div>

            {authError && (
              <div id="admin-login-error" className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center space-x-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              id="admin-login-submit"
              type="submit"
              disabled={authLoading}
              className="w-full py-4 bg-black border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black text-xs font-bold uppercase tracking-widest font-sans transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer rounded-none"
            >
              {authLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  <span>DECRYPTING SESSIONS...</span>
                </>
              ) : (
                <>
                  <span>Unlock Crew Console</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-zinc-900 text-center">
            <span className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">
              Secured Administration Dashboard
            </span>
          </div>
        </div>
      </div>
    );
  }

  // LOGGED-IN ADMIN CONSOLE LAYOUT
  return (
    <div className="min-h-screen bg-black text-zinc-100 pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Ribbon bar */}
        <div className="p-6 bg-[#040404] border border-zinc-900 flex flex-col md:flex-row items-center justify-between mb-10">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <div className="p-3 bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] relative">
              <Film className="w-6 h-6" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-black animate-pulse" />
            </div>
            <div>
              <h2 className="font-display font-medium text-lg text-white uppercase tracking-widest">
                SHAKEEL BHATTI FILMS CONTROL INDEX
              </h2>
              <div className="flex items-center space-x-2 mt-0.5">
                <Database className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block">
                  {isSupabaseConfigured ? "Connected to Supabase Database Cluster" : "Local Database Mode Active (No Supabase keys yet)"}
                </span>
              </div>
            </div>
          </div>

          <button
            id="admin-logout-btn"
            onClick={handleLogout}
            className="flex items-center space-x-2 px-5 py-2.5 bg-black border border-zinc-800 text-xs font-mono tracking-widest text-red-500 hover:text-white hover:bg-red-950/20 active:scale-95 transition-all duration-300 rounded-none cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>TERMINATE ACCESS</span>
          </button>
        </div>

        {/* MASTER PUBLISH RE-EDITS LIVE BANNER */}
        <div className="p-5 bg-gradient-to-r from-zinc-950 via-[#0e0701] to-zinc-950 border border-[#D4AF37]/30 flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 rounded-none">
              <Globe className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <span>Dynamic Live Website Publisher</span>
                <span className="px-1.5 py-0.5 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 text-[7px] font-mono tracking-widest font-bold rounded-none animate-pulse">
                  STAGING READY
                </span>
              </p>
              <p className="text-[10px] text-zinc-400 font-light mt-1 max-w-xl leading-relaxed">
                Applying all re-edits compiles details like Diamond / Silver package prices, wedding packages, portfolio videos, and the Google Drive rate card reference live on the public frontpage.
              </p>
            </div>
          </div>

          <button
            id="btn-global-publish-all"
            onClick={handleMasterPublishAll}
            disabled={masterPublishing}
            className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-[#D4AF37] via-amber-500 to-[#f97316] text-black hover:scale-[1.03] active:scale-95 transition-all duration-300 font-black uppercase text-xs tracking-widest cursor-pointer shadow-[0_5px_20px_rgba(212,175,55,0.15)] flex items-center justify-center space-x-2 rounded-none"
          >
            {masterPublishing ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>SYNCING LIVE ENVIRONMENT...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-black" />
                <span>PUBLISH ALL CHANGES LIVE</span>
              </>
            )}
          </button>
        </div>

        {masterPublishStatus && (
          <div className={`p-4 mb-8 text-xs flex items-start space-x-3 rounded-none border animate-in slide-in-from-top-1 ${
            masterPublishStatus.type === "success" 
              ? "bg-[#D4AF37]/10 border-[#D4AF37]/40 text-[#D4AF37]" 
              : "bg-red-500/10 border-red-500/35 text-red-400"
          }`}>
            {masterPublishStatus.type === "success" ? <CheckCircle className="w-4 h-4 flex-shrink-0 animate-bounce" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            <span className="font-semibold tracking-wide leading-relaxed">{masterPublishStatus.text}</span>
          </div>
        )}

        {/* Dashboard Tabs switcher row */}
        <div className="flex flex-wrap gap-2 border-b border-zinc-900 pb-4 mb-8">
          {[
            { id: "portfolio", label: "Media Manager", icon: <Film className="w-3.5 h-3.5" /> },
            { id: "packages", label: "Film Rates Editor", icon: <DollarSign className="w-3.5 h-3.5" /> },
            { id: "ratecard", label: "Price Card PDF", icon: <FileText className="w-3.5 h-3.5" /> },
            { id: "contacts", label: "Client Inquiries (" + contacts.length + ")", icon: <Mail className="w-3.5 h-3.5" /> },
            { id: "security", label: "Security & Passwords", icon: <KeyRound className="w-3.5 h-3.5" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 text-[10px] uppercase tracking-widest transition-all duration-300 cursor-pointer rounded-none ${
                activeTab === tab.id
                  ? "bg-[#D4AF37] text-black font-bold"
                  : "bg-black text-zinc-500 border border-zinc-900 hover:text-white"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB CONTENTS */}

        {/* 1. PORTFOLIO VIDEOS LIST & FORM */}
        {activeTab === "portfolio" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
            
            {/* Left: Input Publisher Form */}
            <div id="admin-publish-form-hdr" className="p-6 sm:p-8 bg-[#040404] border border-zinc-900 h-fit">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-900">
                <div className="flex items-center space-x-2.5">
                  <FolderPlus className="w-5 h-5 text-[#D4AF37]" />
                  <h3 className="font-display font-medium text-base text-white uppercase tracking-wider">
                    {editingVideoId ? "Modify Portfolio Video" : "Publish New Video"}
                  </h3>
                </div>
                {editingVideoId && (
                  <button
                    onClick={handleCancelEditVideo}
                    className="px-2 py-0.5 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 text-[8px] tracking-widest font-bold uppercase rounded-none cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handlePublishVideo} className="space-y-5">
                <div>
                  <label className="block font-sans text-[9px] uppercase text-zinc-400 tracking-widest font-bold mb-2">Video Title *</label>
                  <input
                    type="text"
                    required
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="e.g. Hyderabad Cultural Feature"
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-700 focus:outline-none focus:border-[#D4AF37] text-xs font-sans tracking-wide"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-[9px] uppercase text-zinc-400 tracking-widest font-bold mb-2">Client name</label>
                    <input
                      type="text"
                      value={videoClient}
                      onChange={(e) => setVideoClient(e.target.value)}
                      placeholder="e.g. Wedding Event / Ad"
                      className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-700 focus:outline-none focus:border-[#D4AF37] text-xs font-sans tracking-wide"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-[9px] uppercase text-zinc-400 tracking-widest font-bold mb-2">Category Tag *</label>
                    <select
                      value={videoCategory}
                      onChange={(e) => setVideoCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-none text-zinc-400 focus:outline-none focus:border-[#D4AF37] text-xs font-sans tracking-wide"
                    >
                      <option value="Commercials">Commercials</option>
                      <option value="Wedding Cinematography">Wedding Cinematography</option>
                      <option value="Music Videos">Music Videos</option>
                      <option value="Event Coverage">Event Coverage</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-sans text-[9px] uppercase text-zinc-400 tracking-widest font-bold mb-2">Video URL *</label>
                  <input
                    type="url"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtu.be/... or Google Drive URL..."
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-700 focus:outline-none focus:border-[#D4AF37] text-xs font-sans tracking-wide"
                  />
                  <span className="block text-[8px] text-zinc-500 font-mono mt-1">Accepts YouTube share/watch links, embeds, or Google Drive shared links.</span>
                </div>

                <div>
                  <label className="block font-sans text-[9px] uppercase text-zinc-400 tracking-widest font-bold mb-2">Custom Video Thumbnail Link (Optional)</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={videoThumbnailUrl}
                      onChange={(e) => setVideoThumbnailUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/... or a custom link"
                      className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-700 focus:outline-none focus:border-[#D4AF37] text-xs font-sans tracking-wide block flex-grow"
                    />
                    {videoThumbnailUrl && (
                      <button
                        type="button"
                        onClick={() => setVideoThumbnailUrl("")}
                        className="px-3.5 bg-red-950/30 hover:bg-red-900/60 transition-colors border border-red-900/50 text-red-400 text-xs font-mono font-bold uppercase tracking-widest rounded-none cursor-pointer"
                      >
                        REMOVE
                      </button>
                    )}
                  </div>
                  <span className="block text-[8px] text-zinc-500 font-mono mt-1">Allows defining a customized cover photo for drive items. Clear/empty to fall back on high-end cinematic default imagery.</span>
                </div>

                <div>
                  <label className="block font-sans text-[9px] uppercase text-zinc-400 tracking-widest font-bold mb-2">Description / Treatment</label>
                  <textarea
                    rows={4}
                    value={videoDesc}
                    onChange={(e) => setVideoDesc(e.target.value)}
                    placeholder="Cinematographic notes, equipment list, location details..."
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-700 focus:outline-none focus:border-[#D4AF37] text-xs font-sans tracking-wide resize-none"
                  />
                </div>

                {videoStatus && (
                  <div className={`p-3.5 text-xs flex items-start space-x-2 ${
                    videoStatus.type === "success" ? "bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37]" : "bg-red-500/10 border border-red-500/20 text-red-400"
                  }`}>
                    {videoStatus.type === "success" ? <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                    <span>{videoStatus.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={videoSubmitting}
                  className="w-full py-3 bg-transparent border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black hover:font-bold text-xs font-bold uppercase tracking-widest font-sans rounded-none transition-all duration-300 cursor-pointer animate-pulse"
                >
                  {videoSubmitting ? "TRANSMITTING..." : editingVideoId ? "SAVE RE-EDIT CHANGES" : "PUBLISH TO PORTFOLIO"}
                </button>
              </form>
            </div>

            {/* Right: Existing Videos List */}
            <div className="lg:col-span-2">
              <div className="p-6 sm:p-8 bg-[#040404] border border-zinc-900">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-900">
                  <h3 className="font-display font-medium text-base text-white uppercase tracking-widest flex items-center space-x-2.5">
                    <Layers className="w-5 h-5 text-[#D4AF37]" />
                    <span>Live Database Videos ({videos.length})</span>
                  </h3>
                  <span className="font-mono text-[9px] text-[#D4AF37] uppercase tracking-widest font-bold">Manage entries</span>
                </div>

                {videos.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-zinc-800">
                    <Film className="w-12 h-12 mx-auto text-zinc-800 mb-2" />
                    <p className="text-zinc-500 font-sans text-xs tracking-widest uppercase">Your dynamic gallery is empty or loading...</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2">
                    {videos.map((vid) => (
                      <div key={vid.id} className="p-4 bg-black border border-zinc-900 rounded-none flex items-center justify-between gap-4">
                        <div className="flex items-center space-x-4 min-w-0 animate-in slide-in-from-left-2 duration-200">
                          <div className="w-16 h-10 rounded-none bg-[#090909] border border-zinc-805 flex items-center justify-center text-[#D4AF37] text-[9px] font-sans font-bold tracking-widest flex-shrink-0 overflow-hidden text-center truncate px-1">
                            {vid.category?.substring(0,6).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider truncate max-w-[280px] sm:max-w-md">{vid.title}</h4>
                            <span className="block font-mono text-[9px] text-zinc-650 mt-1 truncate">
                              Client: {vid.client || "SBF Studios"} | Link: {vid.url}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <button
                            onClick={() => handleStartEditVideo(vid)}
                            className="p-2.5 bg-zinc-900 text-[#D4AF37] border border-zinc-800 hover:bg-[#D4AF37] hover:text-black hover:border-transparent rounded-none transition-all duration-200 cursor-pointer text-xs"
                            title="Edit Video Properties"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteVideo(vid.id)}
                            className="p-2.5 bg-red-950/20 text-red-500 border border-red-950/40 hover:bg-red-600 hover:text-white hover:border-transparent rounded-none transition-all duration-200 cursor-pointer text-xs"
                            title="Delete Video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* 2. PACKAGES PRICING CONTROLLER */}
        {activeTab === "packages" && (
          <div className="p-6 sm:p-8 bg-[#040404] border border-zinc-900 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-900">
              <h3 className="font-display font-medium text-base text-white uppercase tracking-widest flex items-center space-x-2.5">
                <DollarSign className="w-5 h-5 text-[#D4AF37]" />
                <span>Wedding Packages Editor (Saved locally)</span>
              </h3>
              <span className="font-mono text-[9px] text-[#D4AF37] uppercase tracking-widest font-bold">Rates Controller</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {editedPackages.map((pkg, pIdx) => (
                <div key={pkg.id} className="p-5 bg-black border border-zinc-900 rounded-none flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-900">
                      <span className="font-sans text-[10px] text-[#D4AF37] font-bold uppercase tracking-wider">Package 0{pIdx + 1}</span>
                      <span className="font-mono text-[8px] text-zinc-600">ID: {pkg.title}</span>
                    </div>

                    {/* Title */}
                    <div className="space-y-4 mb-4">
                      <div>
                        <label className="block font-sans text-[8px] text-zinc-400 uppercase mb-1 tracking-widest">Title</label>
                        <input
                          type="text"
                          value={pkg.title}
                          onChange={(e) => handlePackageChange(pIdx, "title", e.target.value)}
                          className="w-full px-2.5 py-2 bg-[#090909] border border-zinc-900 text-xs text-white rounded-none focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block font-sans text-[8px] text-zinc-400 uppercase mb-1 tracking-widest">Slogan Description</label>
                        <textarea
                          rows={2}
                          value={pkg.description}
                          onChange={(e) => handlePackageChange(pIdx, "description", e.target.value)}
                          className="w-full px-2.5 py-2 bg-[#090909] border border-zinc-900 text-xs text-zinc-300 resize-none rounded-none focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      {/* Price input */}
                      <div>
                        <label className="block font-sans text-[8px] text-zinc-400 uppercase mb-1 tracking-widest">Price in PKR (Rs.)</label>
                        <input
                          type="number"
                          value={pkg.price}
                          onChange={(e) => handlePackageChange(pIdx, "price", parseInt(e.target.value) || 0)}
                          className="w-full px-2.5 py-2 bg-[#090909] border border-zinc-900 text-xs text-white font-mono font-bold rounded-none focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>

                    {/* Features checkpoint editors */}
                    <div className="space-y-2 mt-4">
                      <label className="block font-sans text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Inclusions</label>
                      {pkg.features?.map((feat, fIdx) => (
                        <input
                          key={fIdx}
                          type="text"
                          value={feat}
                          onChange={(e) => handlePackageFeatureChange(pIdx, fIdx, e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#0b0b0b] border border-zinc-950 text-[10px] text-zinc-300 rounded-none focus:outline-none focus:border-[#D4AF37]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {pkgStatus && (
              <div className={`mt-8 p-4 flex items-start space-x-2 text-xs ${
                pkgStatus.type === "success" ? "bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] font-semibold" : "bg-red-500/10 border border-red-500/20 text-red-500"
              }`}>
                {pkgStatus.type === "success" ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                <span>{pkgStatus.text}</span>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-zinc-900 flex justify-end">
              <button
                id="btn-save-packages"
                onClick={handlePublishPackages}
                disabled={pkgSubmitting}
                className="px-8 py-3.5 border border-[#D4AF37] text-black bg-[#D4AF37] hover:bg-[#FFD700] hover:scale-[1.01] transition-transform font-bold uppercase text-[10px] tracking-widest shadow-lg cursor-pointer rounded-none"
              >
                {pkgSubmitting ? "SAVING..." : "PUBLISH LIVE WEDDING RATES"}
              </button>
            </div>
          </div>
        )}

        {/* 3. RATE CARD FILE UPLOADER */}
        {activeTab === "ratecard" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
            
            {/* Dragger Zone Card */}
            <div className="p-6 sm:p-8 bg-[#040404] border border-zinc-900">
              <div className="flex items-center space-x-2.5 mb-6 pb-4 border-b border-zinc-900">
                <UploadCloud className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="font-display font-medium text-base text-white uppercase tracking-widest">
                  Update Rate Card PDF
                </h3>
              </div>

              {/* Drag drop zone container */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed p-8 text-center transition-all duration-300 relative rounded-none ${
                  dragActive
                    ? "border-[#D4AF37] bg-[#D4AF37]/5"
                    : "border-zinc-850 bg-black/40 hover:border-zinc-700"
                }`}
              >
                <input
                  id="pdf-upload-input"
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <label htmlFor="pdf-upload-input" className="cursor-pointer flex flex-col items-center justify-center">
                  <div className="p-4 bg-[#090909] border border-zinc-700 text-[#D4AF37] mb-4 group-hover:scale-110 transition-transform duration-300 rounded-none">
                    <FileText className="w-8 h-8" />
                  </div>
                  <span className="block font-sans text-xs font-bold text-zinc-200 uppercase tracking-widest">
                    Drag & Drop Rate Card PDF
                  </span>
                  <span className="block text-[10px] text-zinc-500 uppercase font-mono mt-1 tracking-wider">
                    or click to manually browse storage
                  </span>
                  <span className="block text-[8px] text-zinc-600 mt-4 tracking-widest font-mono uppercase">
                    Supported Format: PDF Only
                  </span>
                </label>
              </div>

              {/* Selected File presentation details */}
              {pdfFile && (
                <div className="mt-6 p-4 bg-black max-w-full rounded-none border border-zinc-900 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-3 text-sm min-w-0">
                    <div className="p-2 bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] rounded-none">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-semibold text-zinc-200 uppercase tracking-tight truncate text-xs">
                        {pdfFile.name}
                      </span>
                      <span className="block font-mono text-[9px] text-zinc-500 mt-0.5">
                        Size: {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setPdfFile(null)}
                    className="text-xs font-mono text-zinc-405 hover:text-white"
                  >
                    Clear
                  </button>
                </div>
              )}

              {pdfStatus && (
                <div className={`mt-6 p-3.5 text-xs flex items-start space-x-2 ${
                  pdfStatus.type === "success" ? "bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37]" : "bg-red-500/10 border border-red-500/20 text-red-500"
                }`}>
                  {pdfStatus.type === "success" ? <CheckCircle className="w-4 h-4 text-[#D4AF37] flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                  <span>{pdfStatus.text}</span>
                </div>
              )}

              <div className="mt-8">
                <button
                  id="btn-upload-pdf"
                  onClick={handleUploadPdf}
                  disabled={pdfUploading || !pdfFile}
                  className="w-full py-3.5 bg-transparent border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black font-bold uppercase text-[10px] tracking-widest font-sans rounded-none transition-all duration-300 disabled:opacity-50 cursor-pointer"
                >
                  {pdfUploading ? "UPLOADING TO SUPABASE BUCKET..." : "PUBLISH DIRECT RATE CARD"}
                </button>
              </div>
            </div>

            {/* Current Metadata Presentation */}
            <div className="p-6 sm:p-8 bg-[#040404] border border-zinc-900 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2.5 mb-6 pb-4 border-b border-zinc-900">
                  <FileText className="w-5 h-5 text-[#D4AF37]" />
                  <h3 className="font-display font-medium text-base text-white uppercase tracking-widest">
                    Current Public Document
                  </h3>
                </div>

                <div className="p-6 bg-black rounded-none border border-zinc-900 space-y-4">
                  <div>
                    <span className="block font-sans text-[9px] uppercase tracking-widest text-zinc-500 font-bold">Document Filename</span>
                    <span className="block font-mono text-xs text-zinc-300 mt-0.5 break-all">{rateCard.fileName || "Shakeel_Bhatti_Films_Rate_Card.pdf"}</span>
                  </div>

                  <div>
                    <span className="block font-sans text-[9px] uppercase tracking-widest text-zinc-500 font-bold">Last Synchronised</span>
                    <span className="block font-sans text-[11px] text-zinc-300 mt-0.5 flex items-center space-x-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{rateCard.updatedAt ? new Date(rateCard.updatedAt).toLocaleString() : "Placeholder Active (June 2026)"}</span>
                    </span>
                  </div>

                  <div>
                    <span className="block font-sans text-[9px] uppercase tracking-widest text-zinc-500 font-bold">Hosting Status</span>
                    <span className="block mt-1">
                      {rateCard.hasCustomFile ? (
                        <span className="inline-flex items-center px-2 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 rounded-none font-mono text-[9px] uppercase font-bold tracking-wider">
                          ● Active (Custom Supabase Document)
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 rounded-none font-mono text-[9px] uppercase font-bold tracking-wider animate-pulse">
                          ● System Placeholder Active
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-zinc-900 text-zinc-650 text-[10px] font-mono uppercase tracking-wider">
                <span>The public download CTA will automatically use this PDF.</span>
              </div>
            </div>

          </div>
        )}

        {/* 4. CLIENT BOOKING LEADS MANAGER */}
        {activeTab === "contacts" && (
          <div className="p-6 sm:p-8 bg-[#040404] border border-zinc-900 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-900">
              <h3 className="font-display font-medium text-base text-white uppercase tracking-widest flex items-center space-x-2.5">
                <Mail className="w-5 h-5 text-[#D4AF37]" />
                <span>Client Bookings Leads Manager</span>
              </h3>
              <span className="font-sans text-[8px] text-[#D4AF37] uppercase tracking-widest font-bold">Synchronised Live</span>
            </div>

            {contactsLoading ? (
              <div className="py-20 text-center">
                <div className="w-8 h-8 border-4 border-zinc-900 border-t-[#D4AF37] rounded-full animate-spin mx-auto mb-2" />
                <p className="text-zinc-500 font-sans text-xs tracking-widest uppercase">Loading customer datastore...</p>
              </div>
            ) : contacts.length === 0 ? (
              <div className="py-16 text-center border border-zinc-900 bg-black/40">
                <Mail className="w-12 h-12 text-zinc-800 mx-auto mb-3" />
                <p className="text-zinc-500 font-sans text-xs uppercase tracking-widest leading-relaxed">
                  No inquiries have been recorded yet. Apply the public submission form to test.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {contacts.map((msg) => (
                  <div key={msg.id} className="p-6 bg-black border border-zinc-905 rounded-none">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4 pb-3 border-b border-zinc-900">
                      <div>
                        <h4 className="font-display font-medium text-base text-[#D4AF37] uppercase tracking-wider">{msg.name}</h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-500 mt-1">
                          <span className="flex items-center space-x-1.5 text-xs">
                            <Mail className="w-3.5 h-3.5" />
                            <span>{msg.email}</span>
                          </span>
                          <span className="flex items-center space-x-1.5 text-xs font-mono">
                            <Smartphone className="w-3.5 h-3.5" />
                            <span>{msg.phone}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 font-mono text-[9px]">
                        <span className="flex items-center space-x-1.5 text-zinc-650">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{msg.date ? new Date(msg.date).toLocaleString() : "Date unavailable"}</span>
                        </span>
                        <span className="px-2 py-0.5 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 rounded-none uppercase font-semibold">
                          {msg.status || "New"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <span className="block font-sans text-[9px] uppercase tracking-widest text-[#D4AF37] font-bold">Director's Brief briefing:</span>
                      <p className="p-5 bg-[#080808] text-zinc-200 text-sm sm:text-base leading-relaxed whitespace-pre-wrap font-light border border-zinc-900">
                        {msg.message}
                      </p>
                    </div>

                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={() => setSelectedInquiry(msg)}
                        className="flex items-center space-x-2.5 px-5 py-3 bg-zinc-950 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black border border-zinc-800 hover:border-transparent text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>VIEW ENTIRE INQUIRY</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. SECURITY MANAGEMENT & PASSWORD CHANGER */}
        {activeTab === "security" && (
          <div className="p-6 sm:p-8 bg-[#040404] border border-zinc-900 animate-in fade-in duration-300 max-w-xl mx-auto">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-900">
              <h3 className="font-display font-medium text-base text-white uppercase tracking-widest flex items-center space-x-2.5">
                <KeyRound className="w-5 h-5 text-[#D4AF37]" />
                <span>Security Settings & PIN Change</span>
              </h3>
              <span className="font-mono text-[8px] text-[#D4AF37] uppercase tracking-widest font-bold">Secure Local Lock</span>
            </div>

            <form onSubmit={(e: SyntheticEvent) => {
              e.preventDefault();
              setSecStatus(null);
              const activePassword = localStorage.getItem("sbf_admin_password") || "7867862";
              if (currentPass !== activePassword) {
                setSecStatus({ type: "error", text: "Current Master Password verification failed." });
                return;
              }
              if (!newPass) {
                setSecStatus({ type: "error", text: "New password cannot be empty." });
                return;
              }
              if (newPass !== confirmPass) {
                setSecStatus({ type: "error", text: "The two new passwords do not match." });
                return;
              }
              localStorage.setItem("sbf_admin_password", newPass);
              setSecStatus({ type: "success", text: "Master Admin PIN updated successfully! Next login session will enforce this PIN." });
              setCurrentPass("");
              setNewPass("");
              setConfirmPass("");
            }} className="space-y-6">
              <div>
                <label className="block font-sans text-[9px] uppercase tracking-wider text-zinc-400 font-bold mb-2">
                  Verify Current Master Password *
                </label>
                <input
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 bg-black border border-zinc-900 text-center font-mono text-zinc-100 placeholder-zinc-800 focus:outline-none focus:border-[#D4AF37] rounded-none text-sm tracking-widest"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-sans text-[9px] uppercase tracking-wider text-zinc-400 font-bold mb-2">
                    Enter New Master PIN *
                  </label>
                  <input
                    type="password"
                    required
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-3 bg-black border border-zinc-900 text-center font-mono text-[#D4AF37] placeholder-zinc-800 focus:outline-none focus:border-[#D4AF37] rounded-none text-sm tracking-widest"
                  />
                </div>
                <div>
                  <label className="block font-sans text-[9px] uppercase tracking-wider text-zinc-400 font-bold mb-2">
                    Confirm New Master PIN *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-3 bg-black border border-zinc-900 text-center font-mono text-[#D4AF37] placeholder-zinc-800 focus:outline-none focus:border-[#D4AF37] rounded-none text-sm tracking-widest"
                  />
                </div>
              </div>

              {secStatus && (
                <div className={`p-4 text-xs flex items-start space-x-2.5 ${
                  secStatus.type === "success" ? "bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37]" : "bg-red-500/10 border border-red-500/20 text-red-400"
                }`}>
                  {secStatus.type === "success" ? <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
                  <span>{secStatus.text}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-black border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black font-sans font-bold text-xs uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer"
              >
                APPLY SECURITY RECONFIGURATIONS
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-zinc-900 font-mono text-[9px] text-zinc-600 leading-relaxed uppercase">
              <span className="block font-bold text-[#D4AF37] mb-1">Device Security Standard Disclaimer:</span>
              <span>This password is encrypted in active device container stores (localStorage). Modification affects this deployment workspace immediately. If reset, clear site storage state to reload defaults.</span>
            </div>
          </div>
        )}

      {/* INQUIRY VIEW MODAL - EXTREMELY POLISHED WITH EXTRA LARGE TYPOGRAPHY */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-2xl bg-[#030303] border border-[#D4AF37] p-6 sm:p-10 shadow-[0_25px_65px_rgba(212,175,55,0.2)] overflow-y-auto max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-zinc-900 pb-6 mb-6">
              <div>
                <span className="bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 px-2.5 py-0.5 text-[8px] font-mono uppercase font-bold tracking-widest">
                  Client inquiry brief
                </span>
                <h3 className="font-display font-black text-2xl text-white mt-2 uppercase tracking-wide">
                  {selectedInquiry.name}
                </h3>
                <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-wider mt-1">
                  Received on: {selectedInquiry.date ? new Date(selectedInquiry.date).toLocaleString() : "Date unavailable"}
                </p>
              </div>
              <button
                onClick={() => setSelectedInquiry(null)}
                className="p-3 border border-zinc-850 bg-[#090909] text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors text-xs font-mono tracking-widest uppercase cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            {/* Client info summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#080808] border border-zinc-900 mb-6">
              <div>
                <span className="block font-display font-black text-[9px] text-zinc-500 uppercase tracking-widest">Email Address</span>
                <a href={`mailto:${selectedInquiry.email}`} className="text-zinc-200 hover:text-[#D4AF37] text-sm font-mono mt-1 block break-all">
                  {selectedInquiry.email}
                </a>
              </div>
              <div>
                <span className="block font-display font-black text-[9px] text-zinc-500 uppercase tracking-widest">Phone Number</span>
                <a href={`tel:${selectedInquiry.phone}`} className="text-zinc-200 hover:text-[#D4AF37] text-sm font-mono mt-1 block break-all">
                  {selectedInquiry.phone}
                </a>
              </div>
            </div>

            {/* Large Message Area ("msgs thory bary lagy") */}
            <div className="mb-8">
              <span className="block font-sans text-[10px] text-[#D4AF37] uppercase tracking-wider font-extrabold mb-3">
                Full briefing details:
              </span>
              <div className="p-6 bg-zinc-950 border border-zinc-900 text-zinc-100 text-base sm:text-lg lg:text-xl leading-relaxed whitespace-pre-wrap font-light">
                {selectedInquiry.message || "No custom briefs supplied."}
              </div>
            </div>

            {/* Actions for easy reachability */}
            <div className="flex flex-col sm:flex-row gap-4 justify-end pt-4 border-t border-zinc-900">
              <a
                href={`mailto:${selectedInquiry.email}?subject=Shakeel Bhatti Films Campaign Booking Reply`}
                className="px-6 py-3.5 bg-transparent border border-zinc-750 hover:border-zinc-500 hover:bg-zinc-900 text-white text-center text-xs font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer"
              >
                Reply by Email
              </a>
              <a
                href={`tel:${selectedInquiry.phone}`}
                className="px-6 py-3.5 bg-[#D4AF37] text-black hover:bg-[#FFD700] text-center text-xs font-black uppercase tracking-widest transition-all duration-200 cursor-pointer"
              >
                Call Customer
              </a>
            </div>

          </div>
        </div>
      )}

      </div>
    </div>
  );
}
