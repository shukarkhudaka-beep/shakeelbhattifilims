import { createClient } from "@supabase/supabase-js";
import { VideoEntry, ContactMessage, PackageEntry } from "./types";

// Grab environment variables
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseUrl !== "MY_SUPABASE_URL" && 
  supabaseAnonKey && 
  supabaseAnonKey !== "MY_SUPABASE_ANON_KEY"
);

// Initialize client safely if configured
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const defaultVideos: VideoEntry[] = [
  {
    id: "wedding_gd_1",
    title: "Timeless SBF Wedding Documentary",
    client: "Luxury Wedding",
    category: "Wedding Cinematography",
    url: "https://drive.google.com/file/d/1FVFNioQQJ02DU2_rq-ZHaP0PeIWpQ90z/view?usp=drivesdk",
    description: "A signature luxury cinematic wedding documentary capturing pure emotions and timeless memories across Sindh.",
    thumbnailUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "comm_gd_1",
    title: "High-End SBF Commercial Campaign",
    client: "Signature Client",
    category: "Commercials",
    url: "https://drive.google.com/file/d/1RCM7KAD3pZRB_2lGz2H1N7WC_gt0i24Z/view?usp=drivesdk",
    description: "An elite cinematic brand commercial detailing dynamic creative composition, meticulous focus, and high-fidelity grading.",
    thumbnailUrl: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "user_event_1",
    title: "Elite Festival & Cultural Showcase",
    client: "Sindh Cultural Event",
    category: "Events",
    url: "https://drive.google.com/file/d/1d7o3LpN4N-Jh4LvbCYtXLrwnZzrs0O1Z/view?usp=sharing",
    description: "Bespoke cinematic action event trailer depicting the beautiful heritage, energetic vibes, and gorgeous nature highlights of active Sindh gatherings.",
    thumbnailUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "user_music_1",
    title: "Unplugged Acoustic Sufi Track",
    client: "Sufi Ensemble Karachi",
    category: "Music Video",
    url: "https://drive.google.com/file/d/1qio0PvFII3ruxJTLer7azP6w1s1T7W1-/view?usp=sharing",
    description: "Deep soul composition. High contrast twilight grading coupled with premium misty naturescapes and slow lens-blur focal motion.",
    thumbnailUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "user_music_2",
    title: "Atmospheric Indigo Cinematic Reel",
    client: "Modern Sindh Wave",
    category: "Music Video",
    url: "https://drive.google.com/file/d/1LXUklTTt5-jGakUVGim3lFAz-QqTHQwI/view?usp=sharing",
    description: "Rich indigo color grading and geometric lens flares synchronizing heavy ambient rhythms with smooth cinema dolly runs.",
    thumbnailUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "user_wedding_royal",
    title: "Royal Sindhi Baraat Narrative",
    client: "Al-Hamd Magnates",
    category: "Wedding Cinematography",
    url: "https://drive.google.com/file/d/1d7o3LpN4N-Jh4LvbCYtXLrwnZzrs0O1Z/view?usp=drive_link",
    description: "An absolute magnum opus. High-definition drone vistas, dynamic handheld luxury gimble pans, and heartwarming Sindhi traditional reception emotions.",
    thumbnailUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=600"
  }
];

// Dual-mode Helper: Fetch all videos
export async function getVideos(): Promise<VideoEntry[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      
      const list = (data || []).map((v: any) => ({
        id: String(v.id),
        title: v.title || "",
        client: v.client || "",
        category: v.category || "Commercials",
        url: v.url || "",
        description: v.description || "",
        thumbnailUrl: v.thumbnail_url || v.thumbnailUrl || ""
      }));

      // Ensure default Google Drive items are joined/seeded if table is empty
      if (list.length === 0) {
        return [...defaultVideos];
      }
      return list;
    } catch (err) {
      console.warn("Supabase fetch failed, falling back to local storage:", err);
    }
  }

  // Fallback to localStorage
  const local = localStorage.getItem("sbf_videos");
  let videosList: VideoEntry[] = [];
  if (local) {
    try {
      videosList = JSON.parse(local);
    } catch (e) {
      videosList = [];
    }
  } else {
    videosList = [...defaultVideos];
    localStorage.setItem("sbf_videos", JSON.stringify(videosList));
    return videosList;
  }

  // Upgrade existing custom local stores to include the Google Drive files if absent
  const hasWedding = videosList.some(v => v.url?.includes("1FVFNioQQJ02DU2_rq-ZHaP0PeIWpQ90z"));
  const hasUserEvent = videosList.some(v => v.url?.includes("1d7o3LpN4N-Jh4LvbCYtXLrwnZzrs0O1Z"));
  const hasUserMusic1 = videosList.some(v => v.url?.includes("1qio0PvFII3ruxJTLer7azP6w1s1T7W1-"));
  const hasUserMusic2 = videosList.some(v => v.url?.includes("1LXUklTTt5-jGakUVGim3lFAz-QqTHQwI"));
  
  let updated = false;
  if (!hasWedding) {
    videosList.push(defaultVideos[0]);
    updated = true;
  }
  if (!hasUserEvent) {
    // Add both Event and Wedding variants of that file
    videosList.push(defaultVideos[2]);
    videosList.push(defaultVideos[5]);
    updated = true;
  }
  if (!hasUserMusic1) {
    videosList.push(defaultVideos[3]);
    updated = true;
  }
  if (!hasUserMusic2) {
    videosList.push(defaultVideos[4]);
    updated = true;
  }
  
  if (updated) {
    localStorage.setItem("sbf_videos", JSON.stringify(videosList));
  }
  
  return videosList;
}

// Dual-mode Helper: Insert a video
export async function insertVideo(video: Omit<VideoEntry, "id">): Promise<VideoEntry> {
  const newId = Math.random().toString(36).substring(2, 11).toUpperCase();
  const newVideo: VideoEntry = {
    id: newId,
    ...video
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("videos")
        .insert([{
          title: video.title,
          client: video.client,
          category: video.category,
          url: video.url,
          description: video.description,
          thumbnail_url: video.thumbnailUrl
        }])
        .select()
        .single();
      
      if (error) throw error;
      if (data) {
        return {
          id: String(data.id),
          title: data.title || "",
          client: data.client || "",
          category: data.category || "Commercials",
          url: data.url || "",
          description: data.description || "",
          thumbnailUrl: data.thumbnail_url || ""
        };
      }
    } catch (err) {
      console.warn("Supabase insert failed, falling back to local storage:", err);
    }
  }

  // Local storage fallback
  const current = await getVideos();
  const updated = [newVideo, ...current];
  localStorage.setItem("sbf_videos", JSON.stringify(updated));
  return newVideo;
}

// Dual-mode Helper: Update an existing video entry
export async function updateVideo(id: string, updatedFields: Partial<Omit<VideoEntry, "id">>): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const queryId = id.match(/^\d+$/) ? parseInt(id, 10) : id;
      const { error } = await supabase
        .from("videos")
        .update({
          title: updatedFields.title,
          client: updatedFields.client,
          category: updatedFields.category,
          url: updatedFields.url,
          description: updatedFields.description,
          thumbnail_url: updatedFields.thumbnailUrl
        })
        .eq("id", queryId);
      
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn("Supabase update failed, falling back to local storage:", err);
    }
  }

  // Local storage fallback
  const current = await getVideos();
  const index = current.findIndex(v => v.id === id);
  if (index !== -1) {
    current[index] = {
      ...current[index],
      ...updatedFields
    };
    localStorage.setItem("sbf_videos", JSON.stringify(current));
    return true;
  }
  return false;
}

// Dual-mode Helper: Delete a video
export async function deleteVideo(id: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      // Check if ID is likely a UUID or an integer from Supabase
      const queryId = id.match(/^\d+$/) ? parseInt(id, 10) : id;
      const { error } = await supabase
        .from("videos")
        .delete()
        .eq("id", queryId);
      
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn("Supabase delete failed, falling back to local storage:", err);
    }
  }

  // Local storage fallback
  const current = await getVideos();
  const filtered = current.filter(v => v.id !== id);
  localStorage.setItem("sbf_videos", JSON.stringify(filtered));
  return true;
}

// Dual-mode Helper: Upload rate card PDF to storage or fallback
export async function uploadRateCardPdf(file: File): Promise<string> {
  if (isSupabaseConfigured && supabase) {
    try {
      // Upload to bucket 'ratecards'. Create file name 'ratecard.pdf' or dynamic filename
      const fileExt = file.name.split('.').pop();
      const fileName = `ratecard_${Date.now()}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from("ratecards")
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) throw error;

      // Obtain public URL
      const { data: publicUrlData } = supabase.storage
        .from("ratecards")
        .getPublicUrl(fileName);

      const uploadedUrl = publicUrlData.publicUrl;
      localStorage.setItem("sbf_rate_card_url", uploadedUrl);
      localStorage.setItem("sbf_rate_card_filename", file.name);
      localStorage.setItem("sbf_rate_card_updated", new Date().toISOString());
      
      return uploadedUrl;
    } catch (err) {
      console.warn("Supabase storage upload failed, falling back to local b64:", err);
    }
  }

  // Fallback to localStorage base64 metadata
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result as string;
      localStorage.setItem("sbf_rate_card_b64", base64);
      localStorage.setItem("sbf_rate_card_filename", file.name);
      localStorage.setItem("sbf_rate_card_updated", new Date().toISOString());
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}

// Dual-mode Helper: Download/Get rate card URL
export function getRateCardInfo() {
  const filename = localStorage.getItem("sbf_rate_card_filename") || "Shakeel_Bhatti_Films_Rate_Card.pdf";
  const updated = localStorage.getItem("sbf_rate_card_updated") || "";
  const b64 = localStorage.getItem("sbf_rate_card_b64") || "";
  const customUrl = localStorage.getItem("sbf_rate_card_url") || "";

  return {
    fileName: filename,
    updatedAt: updated,
    hasCustomFile: Boolean(b64 || customUrl),
    url: customUrl || b64 || "https://drive.google.com/uc?export=download&id=1H91WtIL6bgy2WpstGclnam9F1dHIGpWC"
  };
}

// Dual-mode Helper: Submit Booking Inquiries
export async function submitContact(contact: Omit<ContactMessage, "id" | "status" | "date">): Promise<ContactMessage> {
  const newMsg: ContactMessage = {
    id: Math.random().toString(36).substring(2, 9).toUpperCase(),
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    message: contact.message,
    date: new Date().toISOString(),
    status: "New"
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("contacts")
        .insert([{
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          message: contact.message,
          status: "New"
        }])
        .select()
        .single();
      
      if (error) throw error;
      if (data) {
        return {
          id: String(data.id),
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          message: data.message || "",
          date: data.created_at || new Date().toISOString(),
          status: data.status || "New"
        };
      }
    } catch (err) {
      console.warn("Supabase contact write failed, falling back to local storage:", err);
    }
  }

  // Fallback
  const current = localStorage.getItem("sbf_contacts");
  const messages = current ? JSON.parse(current) : [];
  const updated = [newMsg, ...messages];
  localStorage.setItem("sbf_contacts", JSON.stringify(updated));
  return newMsg;
}

// Dual-mode Helper: Fetch all messages for admin
export async function getContacts(): Promise<ContactMessage[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("contacts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data || []).map((m: any) => ({
        id: String(m.id),
        name: m.name || "",
        email: m.email || "",
        phone: m.phone || "",
        message: m.message || "",
        date: m.created_at || new Date().toISOString(),
        status: m.status || "New"
      }));
    } catch (err) {
      console.warn("Supabase contact view failed:", err);
    }
  }

  const current = localStorage.getItem("sbf_contacts");
  return current ? JSON.parse(current) : [];
}

// Dual-mode Helper: Fetch all film packages/rates
export async function getDbPackages(): Promise<PackageEntry[]> {
  // 1. Try Supabase first if configured
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("packages")
        .select("*")
        .order("id", { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((p: any) => ({
          id: p.package_id || p.id,
          title: p.title || "",
          price: Number(p.price || 0),
          description: p.description || "",
          features: Array.isArray(p.features) ? p.features : (typeof p.features === 'string' ? JSON.parse(p.features) : [])
        }));
      }
      if (error) {
        console.warn("Supabase packages table queried with error (might not exist yet):", error.message);
      }
    } catch (e) {
      console.warn("Supabase packages load failed, falling back to REST/local:", e);
    }
  }

  // 2. Try REST API from local Node server
  try {
    const res = await fetch("/api/packages");
    if (res.ok) {
      const serverPackages = await res.json();
      if (Array.isArray(serverPackages) && serverPackages.length > 0) {
        return serverPackages;
      }
    }
  } catch (err) {
    console.warn("Server API /api/packages fetch failed:", err);
  }

  // 3. Try Local Storage fallback
  const saved = localStorage.getItem("sbf_custom_packages");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      // Ignored
    }
  }

  return [];
}

// Dual-mode Helper: Update and publish packages globally
export async function saveDbPackages(packages: PackageEntry[]): Promise<boolean> {
  // Always update client local preference 
  localStorage.setItem("sbf_custom_packages", JSON.stringify(packages));

  let success = false;

  // 1. Save to Supabase if configured 
  if (isSupabaseConfigured && supabase) {
    try {
      // Upsert each package entry safely
      for (const p of packages) {
        const { error } = await supabase
          .from("packages")
          .upsert({
            id: p.id,
            title: p.title,
            price: p.price,
            description: p.description,
            features: p.features
          }, { onConflict: "id" });

        if (error) {
          console.warn(`Supabase upsert for package ${p.id} failed, trying separate insert:`, error.message);
          // Try inserting as fallback in case upsert is restricted
          await supabase
            .from("packages")
            .insert({
              id: p.id,
              title: p.title,
              price: p.price,
              description: p.description,
              features: p.features
            });
        }
      }
      success = true;
    } catch (err) {
      console.warn("Supabase packages save failed:", err);
    }
  }

  // 2. Save via REST API to Express backend server
  try {
    const res = await fetch("/api/packages", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("sb_films_token") || "authorized_sbf_token"}`
      },
      body: JSON.stringify(packages)
    });
    if (res.ok) {
      success = true;
    }
  } catch (err) {
    console.warn("Server REST PUT /api/packages failed:", err);
  }

  return success;
}
