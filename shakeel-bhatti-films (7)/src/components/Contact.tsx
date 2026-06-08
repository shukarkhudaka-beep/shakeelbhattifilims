import { useState, useEffect, SyntheticEvent, ChangeEvent } from "react";
import { Mail, Phone, MapPin, Send, AlertCircle, Smartphone, Check, Instagram, CheckCircle2 } from "lucide-react";
import { submitContact } from "../supabaseClient";

interface ContactProps {
  prefilledPackage: string;
  onClearPrefill: () => void;
}

export default function Contact({ prefilledPackage, onClearPrefill }: ContactProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: prefilledPackage ? `Hi Shakeel, I am interested in booking your team for the "${prefilledPackage}" package. Let’s collaborate and lock the dates!` : ""
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sync Prefilled Pack updates beautifully inside a controlled effect hook
  useEffect(() => {
    if (prefilledPackage && !formData.message.includes(prefilledPackage)) {
      setFormData(prev => ({
        ...prev,
        message: `Hi Shakeel, I am interested in booking your team for the "${prefilledPackage}" package. Let’s collaborate and lock the dates!`
      }));
    }
  }, [prefilledPackage]);

  const validatePhone = (number: string) => {
    const cleanNumber = number.replace(/[\s-]/g, "");
    // Checks standard phone formats
    return cleanNumber.length >= 7;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setStatus(null);
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setStatus(null);

    const { name, email, phone, message } = formData;

    if (!name || !email || !phone || !message) {
      setStatus({ type: "error", text: "Please complete all fields" });
      return;
    }

    if (!validatePhone(phone)) {
      setStatus({
        type: "error",
        text: "Please enter a valid contact mobile number or WhatsApp coordinate."
      });
      return;
    }

    setLoading(true);
    try {
      await submitContact({
        name,
        email,
        phone,
        message
      });
      
      setStatus({ 
        type: "success", 
        text: "Your production brief was transmitted successfully! Shakeel Bhatti's team will coordinate with you via phone shortly." 
      });
      setFormData({ name: "", email: "", phone: "", message: "" });
      onClearPrefill();
    } catch (err) {
      setStatus({ type: "error", text: "Inquiry delivery failed. Please try WhatsApp coordinates directly." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-black border-t border-zinc-900 relative">
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none select-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Core Features Highlight Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20 border-b border-zinc-905 pb-16">
          {[
            { tag: "PROFESSIONAL EQUIPMENT", desc: "Industry-standard full frame bodies, prime lenses & DJI stabilizers." },
            { tag: "EXPERIENCED TEAM", desc: "Craftsmen seasoned in wedding cinema, high-end ads, and state documentaries." },
            { tag: "CINEMATIC STORYTELLING", desc: "Moving color grading, emotional composition, and bespoke timings." },
            { tag: "QUALITY GUARANTEED", desc: "Absolute clarity, crisp sound, and perfect final presentation formats." }
          ].map((feat, idx) => (
            <div key={idx} className="p-5 bg-[#040404] border border-zinc-900 hover:border-[#D4AF37]/30 transition-all duration-300">
              <CheckCircle2 className="w-5 h-5 text-[#D4AF37] mb-3" />
              <h4 className="font-display font-bold text-[10px] tracking-wider text-white uppercase mb-1">{feat.tag}</h4>
              <p className="text-zinc-500 text-[11px] leading-relaxed font-light">{feat.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Info Details Panel */}
          <div>
            <div className="flex items-center space-x-2 text-[#D4AF37] mb-3 font-sans text-xs tracking-[0.3em] font-bold uppercase">
              <span className="h-1.5 w-1.5 bg-[#D4AF37] animate-pulse"></span>
              <span>Reserve Shooters</span>
            </div>
            
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white uppercase tracking-tight select-none">
              SECURE YOUR <br />
              <span className="amber-gradient font-black">PRODUCTION DATE</span>
            </h2>
            
            <p className="mt-6 text-zinc-400 text-xs sm:text-sm font-light leading-relaxed max-w-lg tracking-wide">
              Have a luxury wedding or grand event in Hyderabad, Sindh, or anywhere across Pakistan? Fill out the brief below and Shakeel Bhatti's senior crew will connect with you.
            </p>

            {/* Official Coordinates Block */}
            <div className="mt-12 space-y-6">
              
              {/* Location */}
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-zinc-950 border border-zinc-900 text-[#D4AF37]">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="block font-sans text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Base Operations Location</span>
                  <p className="text-zinc-100 text-xs font-semibold mt-1 uppercase">Hyderabad, Sindh, Pakistan</p>
                </div>
              </div>

              {/* Contacts */}
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-zinc-950 border border-zinc-900 text-[#D4AF37]">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="block font-sans text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Hotlins & Immediate WhatsApp</span>
                  <div className="mt-1.5 space-y-2">
                    <a 
                      href="https://wa.me/923462735263" 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1.5 text-zinc-200 hover:text-[#D4AF37] font-mono text-xs tracking-wider font-semibold transition-colors"
                    >
                      <span>+92 346 2735263</span>
                      <span className="px-1.5 py-0.5 bg-green-500/10 text-green-500 border border-green-500/20 rounded-none text-[8px] uppercase tracking-widest">WhatsApp Linked</span>
                    </a>
                    <a href="tel:+923163956608" className="block text-zinc-200 hover:text-[#D4AF37] font-mono text-xs tracking-wider font-semibold transition-colors">
                      +92 316 3956608
                    </a>
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-zinc-950 border border-zinc-900 text-[#D4AF37]">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="block font-sans text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Direct Email Coordinates</span>
                  <a href="mailto:shakeelbhattifilims@gmail.com" className="block text-zinc-200 hover:text-[#D4AF37] font-mono text-xs tracking-wider font-semibold mt-1 transition-colors">
                     shakeelbhattifilims@gmail.com
                  </a>
                </div>
              </div>

              {/* Instagram */}
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-zinc-950 border border-zinc-900 text-[#D4AF37]">
                  <Instagram className="w-5 h-5" />
                </div>
                <div>
                  <span className="block font-sans text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Official Showreels Feed</span>
                  <a 
                    href="https://instagram.com/shakeelbhattifilims" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="block text-zinc-200 hover:text-[#D4AF37] font-mono text-xs tracking-wider font-semibold mt-1 transition-colors"
                  >
                     @shakeelbhattifilims
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* Contact Form Container Panel */}
          <div className="p-8 sm:p-10 bg-[#040404] border border-zinc-900 shadow-xl">
            {prefilledPackage && (
              <div className="mb-6 p-4 bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] text-xs flex items-center justify-between">
                <span>Selected Preference: <strong>{prefilledPackage}</strong></span>
                <button
                  onClick={onClearPrefill}
                  className="px-2 py-0.5 text-[8px] uppercase font-bold tracking-widest bg-[#D4AF37] text-black hover:bg-[#FFD700]"
                >
                  Clear Selection
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Full Name */}
              <div>
                <label className="block font-sans text-[8px] uppercase text-zinc-400 tracking-widest font-bold mb-2">
                  Associate / Client Name *
                </label>
                <input
                  id="contact-form-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Zubair Shah"
                  className="w-full px-4 py-3 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-800 focus:outline-none focus:border-[#D4AF37] transition-colors text-xs tracking-wider"
                />
              </div>

              {/* Email & Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-sans text-[8px] uppercase text-zinc-400 tracking-widest font-bold mb-2">
                    Email Address *
                  </label>
                  <input
                    id="contact-form-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. client@agency.com"
                    className="w-full px-4 py-3 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-800 focus:outline-none focus:border-[#D4AF37] transition-colors text-xs tracking-wider"
                  />
                </div>
                <div>
                  <label className="block font-sans text-[8px] uppercase text-zinc-400 tracking-widest font-bold mb-2">
                    Mobile Phone / WhatsApp *
                  </label>
                  <input
                    id="contact-form-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. 0346 2735263"
                    className="w-full px-4 py-3 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-800 focus:outline-none focus:border-[#D4AF37] transition-colors text-xs tracking-wider"
                  />
                </div>
              </div>

              {/* Project Brief message text */}
              <div>
                <label className="block font-sans text-[8px] uppercase text-zinc-400 tracking-widest font-bold mb-2">
                  Directors Brief & Proposed Schedule *
                </label>
                <textarea
                  id="contact-form-message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={5}
                  required
                  placeholder="Tell us about your visual goal, proposed production date, scale of crew or corporate campaign objectives..."
                  className="w-full px-4 py-3 bg-black border border-zinc-900 rounded-none text-white placeholder-zinc-800 focus:outline-none focus:border-[#D4AF37] transition-colors text-xs resize-none tracking-wider leading-relaxed"
                />
              </div>

              {/* Feedback messages */}
              {status && (
                <div
                  id="contact-status-pnl"
                  className={`p-4 flex items-start space-x-3 text-xs ${
                    status.type === "success"
                      ? "bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] font-semibold"
                      : "bg-red-500/10 border border-red-500/20 text-red-400"
                  }`}
                >
                  {status.type === "success" ? (
                    <Check className="w-5 h-5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              {/* Submit CTA */}
              <button
                id="contact-form-submit"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black text-xs font-bold font-sans uppercase tracking-widest transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>TRAVERSING DIRECTORY CODES...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Inquiry</span>
                  </>
                )}
              </button>

            </form>
          </div>

        </div>

      </div>
    </section>
  );
}
