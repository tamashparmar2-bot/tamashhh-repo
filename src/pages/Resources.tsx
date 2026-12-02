import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../lib/supabaseClient";
import {
  Upload,
  Trash2,
  Copy,
  Check,
  Search,
  ArrowUpDown,
  Download,
  FileText,
  FileCode,
  Video,
  Layers,
  Plus,
  Grid,
  List,
  AlertCircle,
  File,
  Calendar,
  X,
  Lock,
  Unlock
} from "lucide-react";

interface ResourceFile {
  id: string;
  title: string;
  description: string;
  category: "design" | "video" | "vibe-coding" | "code" | "docs";
  fileName: string;
  fileSize: string;
  fileType: string;
  downloads: number;
  createdAt: string;
}

const DEFAULT_RESOURCES: ResourceFile[] = [
  {
    id: "1",
    title: "YASHFX Intro Sequence Template",
    description: "Premiere Pro intro sequence template with modern motion graphics, sound design, and title presets.",
    category: "video",
    fileName: "yashfx-intro-v1.prproj",
    fileSize: "84.5 MB",
    fileType: "prproj",
    downloads: 142,
    createdAt: "2026-04-12",
  },
  {
    id: "2",
    title: "Minimal Design System Assets",
    description: "Full logo vector kit, typography configurations, color palette exports, and Figma design system components.",
    category: "design",
    fileName: "yashfx-design-kit.zip",
    fileSize: "14.2 MB",
    fileType: "zip",
    downloads: 321,
    createdAt: "2026-05-03",
  },
  {
    id: "3",
    title: "Vite + Tailwind Boilerplate",
    description: "Starter template configured with ESLint, Prettier, TypeScript, absolute paths, and pre-built minimal layout wrappers.",
    category: "code",
    fileName: "vite-tailwind-starter.zip",
    fileSize: "2.1 MB",
    fileType: "zip",
    downloads: 98,
    createdAt: "2026-05-10",
  },
  {
    id: "4",
    title: "Vibe Coding React Starter",
    description: "High-speed starter template configured for rapid prototyping with pre-configured routes, states, and tailwind animations.",
    category: "vibe-coding",
    fileName: "vibe-coding-starter.zip",
    fileSize: "8.4 MB",
    fileType: "zip",
    downloads: 512,
    createdAt: "2026-05-20",
  },
  {
    id: "7",
    title: "Zara Kai Fashion Portfolio Source",
    description: "Sleek, fully responsive model portfolio template featuring a custom interactive cursor, custom typography, and native styling.",
    category: "vibe-coding",
    fileName: "fashion_portfolio_modern.html",
    fileSize: "26 KB",
    fileType: "html",
    downloads: 142,
    createdAt: "2026-06-16",
  },
  {
    id: "5",
    title: "Framer Motion Custom Hooks",
    description: "Utility animation hooks for scroll triggers, text animations, and smooth magnetic mouse tracking elements.",
    category: "code",
    fileName: "framer-hooks.json",
    fileSize: "48 KB",
    fileType: "json",
    downloads: 74,
    createdAt: "2026-06-01",
  },
  {
    id: "6",
    title: "Cinematic Color Grading LUTs",
    description: "Professional LUT cube files designed for Sony S-Log3 and LOG footage to achieve clean skin tones and cinematic contrast.",
    category: "video",
    fileName: "yashfx-cinematic-luts.cube",
    fileSize: "12.8 MB",
    fileType: "cube",
    downloads: 45,
    createdAt: "2026-06-05",
  },
];

interface Toast {
  id: string;
  type: "success" | "info" | "error";
  message: string;
}

export default function Resources() {
  // --- States ---
  const [files, setFiles] = useState<ResourceFile[]>(() => {
    const saved = localStorage.getItem("yashfx_resources") || localStorage.getItem("tamashhh_resources");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as ResourceFile[];
        const missing = DEFAULT_RESOURCES.filter(
          (def) => !parsed.some((p) => p.id === def.id)
        );
        if (missing.length > 0) {
          const merged = [...parsed, ...missing];
          localStorage.setItem("yashfx_resources", JSON.stringify(merged));
          return merged;
        }
        return parsed;
      } catch (e) {
        console.error("Failed to parse saved resources:", e);
      }
    }
    return DEFAULT_RESOURCES;
  });

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Admin Auth States (backed by Supabase Auth)
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Upload Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"design" | "video" | "vibe-coding" | "code" | "docs">("design");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Upload Progress Simulator
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState("0 MB/s");
  const [uploadStage, setUploadStage] = useState<"uploading" | "scanning" | "done">("uploading");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync admin state with Supabase Auth session & load RLS-protected resources
  useEffect(() => {
    let mounted = true;
    sessionStorage.removeItem("yashfx_is_admin");

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setIsAdmin(Boolean(session?.user));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setIsAdmin(Boolean(session?.user));
      }
    });

    const fetchResources = async () => {
      try {
        const { data, error } = await supabase
          .from("resources")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0 && mounted) {
          const mapped: ResourceFile[] = data.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            title: String(r.title),
            description: String(r.description),
            category: r.category as ResourceFile["category"],
            fileName: String(r.file_name),
            fileSize: String(r.file_size),
            fileType: String(r.file_type),
            downloads: Number(r.downloads || 0),
            createdAt: r.created_at
              ? String(r.created_at).split("T")[0]
              : new Date().toISOString().split("T")[0],
          }));
          setFiles(mapped);
        }
      } catch {
        // Fallback to default/local resources if table is not yet provisioned
      }
    };

    fetchResources();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) {
      setAuthError("Please enter your administrator email and password.");
      return;
    }

    setIsAuthLoading(true);
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailInput.trim(),
      password: passwordInput,
    });
    setIsAuthLoading(false);

    if (error || !data.user) {
      const msg = error?.message || "Authentication failed. Access denied.";
      setAuthError(msg);
      addToast("error", msg);
      return;
    }

    setIsAdmin(true);
    setShowAuthModal(false);
    setEmailInput("");
    setPasswordInput("");
    setAuthError(null);
    addToast("success", "Administrator authentication successful!");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    addToast("info", "Admin session ended.");
  };

  useEffect(() => {
    localStorage.setItem("yashfx_resources", JSON.stringify(files));
  }, [files]);

  const addToast = (type: "success" | "info" | "error", message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const formatBytes = (bytes: number, decimals = 1) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case "zip":
      case "rar":
      case "7z":
        return <Layers className="w-5 h-5 text-blue-600" />;
      case "prproj":
      case "aep":
      case "mp4":
      case "mov":
      case "cube":
        return <Video className="w-5 h-5 text-blue-600" />;
      case "pdf":
      case "doc":
      case "docx":
        return <FileText className="w-5 h-5 text-blue-600" />;
      case "json":
      case "js":
      case "ts":
      case "tsx":
      case "css":
      case "html":
        return <FileCode className="w-5 h-5 text-blue-600" />;
      default:
        return <File className="w-5 h-5 text-slate-500" />;
    }
  };

  const parseSizeInBytes = (sizeStr: string) => {
    const parts = sizeStr.split(" ");
    const val = parseFloat(parts[0]);
    if (!parts[1]) return val;
    const unit = parts[1].toUpperCase();
    if (unit === "KB") return val * 1024;
    if (unit === "MB") return val * 1024 * 1024;
    if (unit === "GB") return val * 1024 * 1024 * 1024;
    return val;
  };

  const getTotalStorage = () => {
    const totalBytes = files.reduce((acc, f) => acc + parseSizeInBytes(f.fileSize), 0);
    return formatBytes(totalBytes);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      addToast("error", "Please select or drop a resource file first.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStage("uploading");

    const speed = (Math.random() * 8 + 3).toFixed(1);
    setUploadSpeed(`${speed} MB/s`);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploadStage("scanning");
          setTimeout(() => {
            setUploadStage("done");
            setTimeout(() => {
              const extension = selectedFile.name.split(".").pop() || "zip";
              const newFile: ResourceFile = {
                id: Date.now().toString(),
                title: title.trim() || selectedFile.name.replace(/\.[^/.]+$/, ""),
                description: description.trim() || "YASHFX deliverable package file.",
                category,
                fileName: selectedFile.name,
                fileSize: formatBytes(selectedFile.size),
                fileType: extension,
                downloads: 0,
                createdAt: new Date().toISOString().split("T")[0],
              };

              setFiles((prevFiles) => [newFile, ...prevFiles]);
              supabase
                .from("resources")
                .insert({
                  id: newFile.id,
                  title: newFile.title,
                  description: newFile.description,
                  category: newFile.category,
                  file_name: newFile.fileName,
                  file_size: newFile.fileSize,
                  file_type: newFile.fileType,
                  downloads: newFile.downloads,
                })
                .then(({ error }) => {
                  if (error && error.code === "42501") {
                    setFiles((prev) => prev.filter((f) => f.id !== newFile.id));
                    addToast("error", "Unauthorized: Supabase RLS policy denied upload.");
                  }
                });
              addToast("success", `Resource "${newFile.title}" uploaded successfully!`);

              setTitle("");
              setDescription("");
              setCategory("design");
              setSelectedFile(null);
              setIsUploading(false);
              setUploadProgress(0);
            }, 600);
          }, 1000);

          return 100;
        }
        const increment = Math.floor(Math.random() * 12 + 6);
        return Math.min(prev + increment, 100);
      });
    }, 150);
  };

  const handleDownload = (id: string, name: string, fileName: string) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          return { ...f, downloads: f.downloads + 1 };
        }
        return f;
      })
    );
    addToast("success", `Downloading: ${name}`);

    const element = document.createElement("a");
    element.href = `/resources/${fileName}`;
    element.download = fileName;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopyLink = (fileName: string) => {
    const downloadUrl = `${window.location.origin}/resources/${fileName}`;

    navigator.clipboard
      .writeText(downloadUrl)
      .then(() => {
        addToast("success", "Shareable download link copied to clipboard!");
      })
      .catch(() => {
        addToast("error", "Unable to copy link to clipboard.");
      });
  };

  const handleDelete = async (id: string, resourceTitle: string) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) {
      addToast("error", "Administrator authentication required.");
      return;
    }

    const { error } = await supabase.from("resources").delete().eq("id", id);
    if (error && error.code === "42501") {
      addToast("error", "Unauthorized: Supabase RLS policy denied deletion.");
      return;
    }

    setFiles((prev) => prev.filter((f) => f.id !== id));
    addToast("info", `Resource "${resourceTitle}" has been deleted.`);
  };

  const filteredFiles = files.filter((f) => {
    const matchesCategory = filter === "all" || f.category === filter;
    const matchesSearch =
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.fileName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedFiles = [...filteredFiles].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "size") {
      return parseSizeInBytes(b.fileSize) - parseSizeInBytes(a.fileSize);
    }
    if (sortBy === "downloads") {
      return b.downloads - a.downloads;
    }
    return 0;
  });

  return (
    <div className="relative min-h-screen bg-white text-slate-900 pb-24">
      {/* Ambient background glow */}
      <div className="absolute top-24 left-1/4 w-[36rem] h-[36rem] bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Floating Toast Notification Containers */}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, y: -20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className="pointer-events-auto flex items-center justify-between gap-4 bg-white/95 border border-slate-200 p-4 rounded-xl shadow-xl backdrop-blur-md min-w-[280px] max-w-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    toast.type === "success"
                      ? "bg-emerald-500 animate-pulse"
                      : toast.type === "error"
                      ? "bg-rose-500 animate-pulse"
                      : "bg-blue-600 animate-pulse"
                  }`}
                />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                  {toast.message}
                </p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Hero Header */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-b from-blue-50/50 via-white to-slate-50/40 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16 text-center">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-blue-600 text-xs tracking-[0.25em] uppercase font-semibold mb-4 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 inline-block"
          >
            YASHFX ASSET HUB
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold font-podium uppercase tracking-wider text-slate-900"
          >
            Creative <span className="gradient-text">Resources Hub</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-slate-600 max-w-xl mx-auto text-sm sm:text-base"
          >
            A minimal distribution hub for downloading presets, source code, project boilerplates, and creative assets.
          </motion.p>
        </div>
      </section>

      {/* Statistics Metrics Banner */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16 -mt-8 mb-16 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Total Files</span>
            <span className="text-3xl font-bold mt-2 font-podium tracking-wide text-slate-900">
              {files.length}
            </span>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Bandwidth / Storage</span>
            <span className="text-3xl font-bold mt-2 font-podium tracking-wide text-blue-600">
              {getTotalStorage()}
            </span>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Total Downloads</span>
            <span className="text-3xl font-bold mt-2 font-podium tracking-wide text-slate-900">
              {files.reduce((acc, f) => acc + f.downloads, 0)}
            </span>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">System Health</span>
            <span className="text-3xl font-bold mt-2 font-podium tracking-wide text-emerald-600 flex items-center gap-2">
              ONLINE
            </span>
          </div>
        </div>
      </section>

      {/* Main Panel grid layout */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Upload Form or Owner Login */}
          <div className="lg:col-span-4 space-y-6">
            {isAdmin ? (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-base font-bold font-podium uppercase tracking-wider text-slate-900">
                    Upload New Asset
                  </h2>
                  <button
                    onClick={handleLogout}
                    type="button"
                    className="text-xs text-rose-600 hover:text-rose-700 font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>

                <form onSubmit={handleUploadSubmit} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-5 relative">
                  {/* Drag and Drop Zone */}
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => !isUploading && fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
                      dragActive
                        ? "border-blue-600 bg-blue-50"
                        : "border-slate-300 bg-slate-50/70 hover:bg-slate-100 hover:border-blue-400"
                    } ${isUploading ? "opacity-50 pointer-events-none" : ""}`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                      disabled={isUploading}
                    />
                    <Upload className="w-8 h-8 text-blue-600 mb-3" />
                    {selectedFile ? (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-900 break-all max-w-[200px] mx-auto">
                          {selectedFile.name}
                        </p>
                        <p className="text-[10px] text-slate-500">{formatBytes(selectedFile.size)}</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-semibold text-slate-900">Drag &amp; drop asset package</p>
                        <p className="text-[10px] text-slate-500 mt-1">or click to browse local files</p>
                      </div>
                    )}
                  </div>

                  {/* Title input */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">
                      Resource Name
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Motion Pack 2026"
                      disabled={isUploading}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                      required
                    />
                  </div>

                  {/* Category input */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      disabled={isUploading}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 transition-all"
                    >
                      <option value="design">Design Assets</option>
                      <option value="video">Video Projects</option>
                      <option value="vibe-coding">Vibe Coding</option>
                      <option value="code">Code Templates</option>
                      <option value="docs">Documents</option>
                    </select>
                  </div>

                  {/* Description input */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">
                      Short Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Explain what is included in this asset..."
                      disabled={isUploading}
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all resize-none"
                    />
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={isUploading || !selectedFile}
                    className={`w-full flex items-center justify-center gap-2 p-3.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all duration-300 ${
                      isUploading || !selectedFile
                        ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                        : "btn-gradient hover:shadow-lg"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    Upload Resource
                  </button>

                  {/* Uploading progress bar simulation overlay */}
                  <AnimatePresence>
                    {isUploading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-2xl p-6 flex flex-col justify-center items-center text-center"
                      >
                        <div className="w-full max-w-[200px] space-y-4">
                          {uploadStage === "uploading" ? (
                            <>
                              <div className="flex justify-between text-xs text-slate-600 font-semibold">
                                <span>Uploading...</span>
                                <span>{uploadProgress}%</span>
                              </div>
                              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                <motion.div
                                  className="h-full bg-blue-600"
                                  style={{ width: `${uploadProgress}%` }}
                                />
                              </div>
                              <p className="text-[10px] text-slate-400">{uploadSpeed}</p>
                            </>
                          ) : uploadStage === "scanning" ? (
                            <div className="space-y-3">
                              <div className="flex justify-center">
                                <span className="w-8 h-8 rounded-full border-2 border-t-blue-600 border-r-transparent border-l-transparent border-b-transparent animate-spin" />
                              </div>
                              <p className="text-xs text-blue-600 font-semibold tracking-wider">
                                SCANNING FOR INTEGRITY...
                              </p>
                              <p className="text-[10px] text-slate-400">Securing cloud architecture</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <Check className="w-8 h-8 text-emerald-600 mx-auto bg-emerald-50 p-1.5 rounded-full" />
                              <p className="text-xs text-emerald-600 font-bold tracking-wider">
                                COMPLETE!
                              </p>
                              <p className="text-[10px] text-slate-400">Registering resource metadata</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </form>
              </>
            ) : (
              <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl text-center space-y-5">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-100">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold font-podium uppercase tracking-wider text-slate-900">
                    YASHFX Deliverables
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Filter, search, and download production-ready creative assets, boilerplates, templates, and courses published by YASHFX.
                  </p>
                </div>
                <button
                  onClick={() => setShowAuthModal(true)}
                  type="button"
                  className="w-full btn-outline flex items-center justify-center gap-2 p-3 text-xs"
                >
                  <Lock className="w-3.5 h-3.5 text-blue-600" />
                  Owner Access Login
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: File List & Search controls */}
          <div className="lg:col-span-8 space-y-6">
            {/* Filter controls headers */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <h2 className="text-base font-bold font-podium uppercase tracking-wider text-slate-900">
                Asset Registry ({sortedFiles.length})
              </h2>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* Search query field */}
                <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search resources..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-full pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                </div>

                {/* View Mode Toggles */}
                <div className="flex items-center bg-slate-100 border border-slate-200 rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-full transition-all ${
                      viewMode === "grid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
                    }`}
                    aria-label="Grid layout"
                  >
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-full transition-all ${
                      viewMode === "list" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
                    }`}
                    aria-label="List layout"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Filter pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "All Assets" },
                { id: "design", label: "Design" },
                { id: "video", label: "Video Projects" },
                { id: "vibe-coding", label: "Vibe Coding" },
                { id: "code", label: "Code Templates" },
                { id: "docs", label: "Documents" },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                    filter === pill.id
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Sorting pill selection & Count indicator */}
            <div className="flex items-center gap-2 text-xs text-slate-500 pb-2 border-b border-slate-200 justify-between">
              <span className="text-[10px] uppercase tracking-widest font-semibold">
                Sorted by {sortBy}
              </span>
              <div className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900 transition-colors">
                <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs text-slate-700 font-semibold uppercase tracking-wider cursor-pointer focus:ring-0 p-0"
                >
                  <option value="newest">Newest First</option>
                  <option value="size">Largest Size</option>
                  <option value="downloads">Popularity</option>
                </select>
              </div>
            </div>

            {/* Empty state */}
            {sortedFiles.length === 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center">
                <AlertCircle className="w-10 h-10 text-slate-300 mb-3" />
                <h3 className="text-sm font-semibold text-slate-900">No resources found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  We couldn't find any resources matching your search or filters.
                </p>
              </div>
            )}

            {/* Grid layout */}
            {viewMode === "grid" ? (
              <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {sortedFiles.map((file) => (
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="group bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:shadow-lg hover:border-blue-400/50 duration-300"
                    >
                      <div>
                        {/* Tag & Icon header */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                            {getFileIcon(file.fileType)}
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-200">
                            {file.category}
                          </span>
                        </div>

                        {/* Title & info */}
                        <h3 className="text-sm font-bold text-slate-900 tracking-wide group-hover:text-blue-600 transition-colors">
                          {file.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 h-8 leading-relaxed">
                          {file.description}
                        </p>

                        {/* File metrics */}
                        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-slate-500 font-medium">
                          <span>
                            <strong className="text-slate-700">Type:</strong> {file.fileType.toUpperCase()}
                          </span>
                          <span>
                            <strong className="text-slate-700">Size:</strong> {file.fileSize}
                          </span>
                          <span>
                            <strong className="text-slate-700">Downloads:</strong> {file.downloads}
                          </span>
                        </div>
                      </div>

                      {/* Action trigger row */}
                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {file.createdAt}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(file.fileName)}
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all"
                            title="Copy share link"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDelete(file.id, file.title)}
                              className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-all"
                              title="Delete file"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownload(file.id, file.title, file.fileName)}
                            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm shadow-blue-500/20 transition-all"
                            title="Download resource"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              /* List layout */
              <motion.div layout className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {sortedFiles.map((file) => (
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="group bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md hover:border-blue-400/50 transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 flex-shrink-0">
                          {getFileIcon(file.fileType)}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">{file.title}</h3>
                            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">
                              {file.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                            {file.description}
                          </p>

                          <div className="mt-2 flex gap-4 text-[10px] text-slate-500 font-medium">
                            <span>Size: {file.fileSize}</span>
                            <span>Downloads: {file.downloads}</span>
                            <span>Uploaded: {file.createdAt}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right buttons */}
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(file.fileName)}
                          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all"
                          title="Copy share link"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDelete(file.id, file.title)}
                            className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-all"
                            title="Delete file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownload(file.id, file.title, file.fileName)}
                          className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm shadow-blue-500/20 transition-all"
                          title="Download resource"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Admin Passcode Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 space-y-6 relative overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  setEmailInput("");
                  setPasswordInput("");
                  setAuthError(null);
                }}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Close authentication modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-100">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold font-podium uppercase tracking-wider text-slate-900">
                  Administrator Sign In
                </h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Sign in with your authorized Supabase administrator account to unlock upload, editing, and delete actions.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold mb-1.5">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="admin@yashfx.in"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                      required
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter administrator password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                      required
                    />
                  </div>
                  {authError && (
                    <p className="text-[10px] text-rose-600 font-semibold text-center mt-1">
                      {authError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isAuthLoading}
                  className="w-full btn-gradient flex items-center justify-center gap-2 p-3.5 rounded-xl text-xs font-semibold tracking-wider uppercase text-white disabled:opacity-60"
                >
                  {isAuthLoading ? "Verifying..." : "Verify Access"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
