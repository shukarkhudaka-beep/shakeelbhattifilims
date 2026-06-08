import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Ensure JSON parsing with larger size limit for base64 file uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Default Database Structure
const initialData = {
  videos: [
    {
      id: "1",
      title: "Elegance in Motion — Bridal Highlight",
      client: "Ayesha & Bilal Wedding",
      category: "Events",
      url: "https://www.youtube.com/embed/A4839qS8b2U",
      description: "Premium luxury wedding highlight shot in Hyderabad, Sindh. Capturing pure emotions with Arri Alexa and anamorphic lenses."
    },
    {
      id: "2",
      title: "The Sindhi Heritage Documentary",
      client: "Sindh Culture Department",
      category: "Documentaries",
      url: "https://www.youtube.com/embed/y881t8ilMyc",
      description: "A deep cinematic exploration of Hyderabad’s historical sites, craftsmanship, and ancient architecture."
    },
    {
      id: "3",
      title: "Mehran Premium Fragrances TVC",
      client: "Mehran Oud Co.",
      category: "Commercials",
      url: "https://www.youtube.com/embed/C0DPdy98e4c",
      description: "High-end television commercial detailing the craftsmanship of premium scents. Shot with vintage anamorphic primes."
    }
  ],
  packages: [
    {
      id: "pkg-1",
      title: "Cinematic Story Highlight",
      price: 65000,
      description: "Perfect for intimate gatherings, pre-shoots, or artistic corporate highlights with signature color grading.",
      features: [
        "1 Senior Cinematographer",
        "4K Sony FX3 Camera Setup",
        "3-5 Minutes Highlights Film",
        "Professional Sound Design & Mixing",
        "Premium Color Grading (LUT)",
        "Delivery within 15 Days"
      ]
    },
    {
      id: "pkg-2",
      title: "Premium Multi-Cam Production",
      price: 145000,
      description: "Designed for complex commercials, full wedding events, and large-scale multi-day premium visual productions.",
      features: [
        "2 Senior Cinematographers + 1 Director",
        "Red Komodo / Arri Alexa Mini LF",
        "Drone 4K Aerial Coverage (Licensed Pilot)",
        "8-10 Minutes Cinema Feature Film",
        "Full Multi-cam Raw footage delivery",
        "Exclusive Gold-bound Digital Box"
      ]
    },
    {
      id: "pkg-3",
      title: "Elite Post-Production Deluxe",
      price: 280000,
      description: "The ultimate visual craftsmanship. Includes comprehensive pre-production scripting, full cinematography and VFX editing.",
      features: [
        "Full Production Crew & Stylist",
        "4K Dual RED Cine Cameras",
        "Full Script-to-Screen Production",
        "Dolby Atmos Certified Sounds",
        "Davinci Resolve Hollywood Grading",
        "Priority 5-Day Delivery & Unlimited Edits"
      ]
    }
  ],
  contacts: [
    {
      id: "1",
      name: "Zubair Shah",
      email: "zubair@example.com",
      phone: "+92 300 1234567",
      message: "Hi Shakeel, we want to book your team for a high-end corporate documentary in Hyderabad next month. Please share your availability.",
      date: "2026-06-07T12:00:00Z",
      status: "New"
    }
  ],
  rateCard: {
    fileName: "Shakeel_Bhatti_Films_Rate_Card.pdf",
    updatedAt: "2026-06-07T20:07:54Z",
    hasCustomFile: false
  }
};

// Helper to read DB
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
      return initialData;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return initialData;
  }
}

// Helper to write DB
function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

// Initialize database
readDb();

// Secure Admin Session verification (Simple robust hash-less Token validation for reliability)
const ADMIN_PASSWORD_HASH = "sbfilms786"; // Secure custom password
const SESSIONS = new Set<string>();

// Dynamic serving of uploaded rate card
// Ensure direct public and dist files exist
const setupPublicFolder = () => {
  const pubDir = path.join(process.cwd(), "public");
  if (!fs.existsSync(pubDir)) {
    fs.mkdirSync(pubDir, { recursive: true });
  }
  // Create a placeholder PDF if not exist
  const rateCardPath = path.join(pubDir, "Shakeel_Bhatti_Films_Rate_Card.pdf");
  if (!fs.existsSync(rateCardPath)) {
    fs.writeFileSync(rateCardPath, "%PDF-1.5 ... Shakeel Bhatti Films Official Rate Card Placeholder PDF Content ...", "utf-8");
  }
};
setupPublicFolder();

// API Endpoints

// Authentication API
app.post("/api/auth/login", (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD_HASH) {
    const token = "token_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
    SESSIONS.add(token);
    return res.json({ success: true, token });
  }
  return res.status(401).json({ success: false, error: "Invalid admin password" });
});

// Middleware to secure admin access
const verifyAdminToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Unauthorized access" });
  }
  const token = authHeader.replace("Bearer ", "");
  if (SESSIONS.has(token)) {
    return next();
  }
  return res.status(401).json({ error: "Session expired or invalid" });
};

// Portfolio CRUD APIs
app.get("/api/portfolio", (req, res) => {
  const db = readDb();
  res.json(db.videos);
});

app.post("/api/portfolio", verifyAdminToken, (req, res) => {
  const { title, client, category, url, description } = req.body;
  if (!title || !category || !url) {
    return res.status(400).json({ error: "Title, Category and URL are required" });
  }
  
  // Format YouTube URLs so they are embeddable if not already
  let sanitizedUrl = url.trim();
  if (sanitizedUrl.includes("youtube.com/watch?v=")) {
    const videoId = sanitizedUrl.split("v=")[1]?.split("&")[0];
    if (videoId) sanitizedUrl = `https://www.youtube.com/embed/${videoId}`;
  } else if (sanitizedUrl.includes("youtu.be/")) {
    const videoId = sanitizedUrl.split("youtu.be/")[1]?.split("?")[0];
    if (videoId) sanitizedUrl = `https://www.youtube.com/embed/${videoId}`;
  } else if (sanitizedUrl.includes("vimeo.com/") && !sanitizedUrl.includes("player.vimeo.com")) {
    const videoId = sanitizedUrl.split("vimeo.com/")[1]?.split("?")[0];
    if (videoId) sanitizedUrl = `https://player.vimeo.com/video/${videoId}`;
  }

  const db = readDb();
  const newVideo = {
    id: "_" + Math.random().toString(36).substring(2, 9),
    title,
    client: client || "Independent",
    category,
    url: sanitizedUrl,
    description: description || ""
  };
  
  db.videos.unshift(newVideo);
  writeDb(db);
  res.status(201).json(newVideo);
});

app.delete("/api/portfolio/:id", verifyAdminToken, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const initialLength = db.videos.length;
  db.videos = db.videos.filter((v: any) => v.id !== id);
  
  if (db.videos.length === initialLength) {
    return res.status(404).json({ error: "Video entry not found" });
  }

  writeDb(db);
  res.json({ success: true, message: "Video deleted successfully" });
});

// Packages APIs
app.get("/api/packages", (req, res) => {
  const db = readDb();
  res.json(db.packages);
});

app.put("/api/packages", verifyAdminToken, (req, res) => {
  const updatedPackages = req.body;
  if (!Array.isArray(updatedPackages)) {
    return res.status(400).json({ error: "Invalid packages array format" });
  }
  const db = readDb();
  db.packages = updatedPackages;
  writeDb(db);
  res.json({ success: true, packages: db.packages });
});

// Rate Card PDF Upload API
app.post("/api/ratecard/upload", verifyAdminToken, (req, res) => {
  const { base64, fileName } = req.body;
  if (!base64) {
    return res.status(400).json({ error: "No document base64 data received" });
  }

  try {
    const cleanBase64 = base64.split(";base64,").pop();
    const buffer = Buffer.from(cleanBase64, "base64");
    
    // Save to the public and dist folder immediately
    const pdfName = "Shakeel_Bhatti_Films_Rate_Card.pdf";
    const pubPath = path.join(process.cwd(), "public", pdfName);
    fs.writeFileSync(pubPath, buffer);

    // Also write directly into the runtime build dist folder if it exists, so changes are immediate
    const distPath = path.join(process.cwd(), "dist", pdfName);
    if (fs.existsSync(path.join(process.cwd(), "dist"))) {
      fs.writeFileSync(distPath, buffer);
    }

    const db = readDb();
    db.rateCard = {
      fileName: fileName || pdfName,
      updatedAt: new Date().toISOString(),
      hasCustomFile: true
    };
    writeDb(db);

    res.json({ success: true, rateCard: db.rateCard });
  } catch (error: any) {
    console.error("Error saving uploaded PDF:", error);
    res.status(500).json({ error: "Failed to write PDF file to server storage: " + error.message });
  }
});

app.get("/api/ratecard", (req, res) => {
  const db = readDb();
  res.json(db.rateCard || { fileName: "Shakeel_Bhatti_Films_Rate_Card.pdf", updatedAt: "", hasCustomFile: false });
});

// Contact API
app.get("/api/contacts", verifyAdminToken, (req, res) => {
  const db = readDb();
  res.json(db.contacts || []);
});

app.post("/api/contacts", (req, res) => {
  const { name, email, phone, message } = req.body;
  
  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Basic mobile validate
  const phoneRegex = /^(\+92|0|0092)?(3\d{2}|\d{3})\d{7}$/;
  const isMatch = phoneRegex.test(phone.replace(/[\s-]/g, ""));
  if (!isMatch) {
    return res.status(400).json({ error: "Please enter a valid Pakistani mobile number (e.g. +92 346 2735263)" });
  }

  const db = readDb();
  if (!db.contacts) db.contacts = [];

  const newContact = {
    id: "_" + Math.random().toString(36).substring(2, 9),
    name,
    email,
    phone,
    message,
    date: new Date().toISOString(),
    status: "New"
  };

  db.contacts.unshift(newContact);
  writeDb(db);
  res.status(201).json({ success: true, message: "Your booking request has been submitted successfully! We will contact you or call you shortly." });
});

// Start integration with Vite or production build
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve ratecard explicitly if requested from public assets directly
    app.get("/Shakeel_Bhatti_Films_Rate_Card.pdf", (req, res) => {
      const livePath = path.join(distPath, "Shakeel_Bhatti_Films_Rate_Card.pdf");
      const fallbackPath = path.join(process.cwd(), "public", "Shakeel_Bhatti_Films_Rate_Card.pdf");
      if (fs.existsSync(livePath)) {
        res.sendFile(livePath);
      } else if (fs.existsSync(fallbackPath)) {
        res.sendFile(fallbackPath);
      } else {
        res.status(404).send("Rate Card PDF file was not found under server paths");
      }
    });

    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SYS] Shakeel Bhatti Films dynamic server running on port ${PORT}`);
  });
}

startServer();
