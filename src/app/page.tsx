"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Upload, 
  Film, 
  Settings, 
  LayoutDashboard, 
  Trash2, 
  Download, 
  Play, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Search,
  ArrowUpDown,
  X,
  FileVideo,
  Sparkles,
  Copy,
  Moon,
  Sun,
  User
} from "lucide-react";
import { cn, formatDuration, formatYouTubeTimestamp } from "@/lib/utils";
import { analyzeVideoChapters, ChapterAnalysis } from "@/lib/ai";

interface VideoProject {
  id: string;
  name: string;
  duration: number;
  thumbnail: string;
  uploadedAt: string;
  chapters: Chapter[];
  status: "processing" | "completed" | "error";
}

interface Chapter {
  id: string;
  timestamp: number;
  title: string;
  description: string;
}

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"home" | "dashboard" | "settings">("home");
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [selectedProject, setSelectedProject] = useState<VideoProject | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "name" | "duration">("date");
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [userName, setUserName] = useState("Creator");
  const [darkMode, setDarkMode] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("chapterstamp-projects");
    const savedUser = localStorage.getItem("chapterstamp-user");
    if (saved) {
      try {
        setProjects(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load projects");
      }
    } else {
      // Pre-populate with sample data
      const sampleProjects: VideoProject[] = [
        {
          id: "1",
          name: "Next.js 14 Tutorial - Complete Guide.mp4",
          duration: 1845,
          thumbnail: "",
          uploadedAt: "2024-03-15T10:30:00Z",
          status: "completed",
          chapters: [
            { id: "c1", timestamp: 0, title: "Introduction", description: "Overview of Next.js 14 features" },
            { id: "c2", timestamp: 145, title: "Project Setup", description: "Creating your first Next.js 14 app" },
            { id: "c3", timestamp: 420, title: "App Router Explained", description: "Understanding the new routing system" },
            { id: "c4", timestamp: 890, title: "Server Components", description: "Deep dive into React Server Components" },
            { id: "c5", timestamp: 1240, title: "Data Fetching", description: "New patterns for fetching data" },
            { id: "c6", timestamp: 1560, title: "Deployment", description: "Deploying to Vercel and other platforms" },
            { id: "c7", timestamp: 1780, title: "Conclusion", description: "Next steps and resources" },
          ]
        },
        {
          id: "2",
          name: "Tokyo Vlog - Day 1 Shibuya.mp4",
          duration: 920,
          thumbnail: "",
          uploadedAt: "2024-03-14T16:45:00Z",
          status: "completed",
          chapters: [
            { id: "c8", timestamp: 0, title: "Morning Coffee", description: "Cafe hopping in Shibuya" },
            { id: "c9", timestamp: 180, title: "Shibuya Crossing", description: "The famous scramble crossing" },
            { id: "c10", timestamp: 420, title: "Shopping District", description: "Exploring Center-gai" },
            { id: "c11", timestamp: 680, title: "Sunset Views", description: "Shibuya Sky observation deck" },
            { id: "c12", timestamp: 840, title: "Dinner", description: "Ramen shop recommendations" },
          ]
        },
        {
          id: "3",
          name: "Product Review - Sony WH-1000XM5.mp4",
          duration: 645,
          thumbnail: "",
          uploadedAt: "2024-03-13T09:15:00Z",
          status: "completed",
          chapters: [
            { id: "c13", timestamp: 0, title: "Unboxing", description: "First impressions and packaging" },
            { id: "c14", timestamp: 120, title: "Design & Build", description: "Comfort and materials analysis" },
            { id: "c15", timestamp: 280, title: "Sound Quality", description: "Audio testing and comparison" },
            { id: "c16", timestamp: 450, title: "Noise Cancellation", description: "ANC performance in different environments" },
            { id: "c17", timestamp: 580, title: "Verdict", description: "Pros, cons, and final recommendation" },
          ]
        },
      ];
      setProjects(sampleProjects);
    }
    if (savedUser) {
      setUserName(savedUser);
    }
    setLoading(false);
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (!loading) {
      localStorage.setItem("chapterstamp-projects", JSON.stringify(projects));
    }
  }, [projects, loading]);

  useEffect(() => {
    localStorage.setItem("chapterstamp-user", userName);
  }, [userName]);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("video/")) {
      showToast("Please upload a valid video file", "error");
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      showToast("File size must be less than 500MB", "error");
      return;
    }

    const videoUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    
    video.onloadedmetadata = async () => {
      const duration = video.duration;
      URL.revokeObjectURL(videoUrl);
      
      const newProject: VideoProject = {
        id: Date.now().toString(),
        name: file.name,
        duration: duration,
        thumbnail: videoUrl,
        uploadedAt: new Date().toISOString(),
        status: "processing",
        chapters: []
      };
      
      setProjects(prev => [newProject, ...prev]);
      setSelectedProject(newProject);
      showToast("Video uploaded successfully. Analyzing...", "success");
      
      // Analyze with AI
      setAnalyzing(true);
      try {
        const chapters = await analyzeVideoChapters(file.name, duration);
        const chaptersWithIds = chapters.map((c, idx) => ({
          id: `${newProject.id}-${idx}`,
          timestamp: c.timestamp,
          title: c.title,
          description: c.description || ""
        }));
        
        setProjects(prev => prev.map(p => 
          p.id === newProject.id 
            ? { ...p, chapters: chaptersWithIds, status: "completed" }
            : p
        ));
        
        if (selectedProject?.id === newProject.id) {
          setSelectedProject(prev => prev ? { ...prev, chapters: chaptersWithIds, status: "completed" } : null);
        }
        
        showToast("Chapters generated successfully!", "success");
      } catch (error) {
        setProjects(prev => prev.map(p => 
          p.id === newProject.id ? { ...p, status: "error" } : p
        ));
        showToast("Failed to analyze video. Please try again.", "error");
      } finally {
        setAnalyzing(false);
      }
    };
    
    video.src = videoUrl;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (selectedProject?.id === id) {
      setSelectedProject(null);
    }
    showToast("Project deleted", "info");
  };

  const deleteChapter = (projectId: string, chapterId: string) => {
    setProjects(prev => prev.map(p => 
      p.id === projectId 
        ? { ...p, chapters: p.chapters.filter(c => c.id !== chapterId) }
        : p
    ));
    if (selectedProject?.id === projectId) {
      setSelectedProject(prev => prev ? {
        ...prev,
        chapters: prev.chapters.filter(c => c.id !== chapterId)
      } : null);
    }
  };

  const exportYouTubeChapters = (project: VideoProject) => {
    const lines = project.chapters.map(c => 
      `${formatYouTubeTimestamp(c.timestamp)} ${c.title}`
    ).join("\n");
    
    navigator.clipboard.writeText(lines);
    showToast("YouTube chapters copied to clipboard!", "success");
    setShowExportModal(false);
  };

  const filteredProjects = projects
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "date") return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "duration") return b.duration - a.duration;
      return 0;
    });

  const totalChapters = projects.reduce((acc, p) => acc + p.chapters.length, 0);
  const completedProjects = projects.filter(p => p.status === "completed").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-bg-base/80 backdrop-blur-md border-b border-border-default">
        <div className="max-w-[1080px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <Film className="w-4 h-4 text-black" />
            </div>
            <span className="font-semibold text-lg tracking-tight">ChapterStamp</span>
          </div>
          
          <div className="flex items-center gap-1 bg-bg-raised rounded-full p-1">
            {[
              { id: "home", icon: Upload, label: "Home" },
              { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
              { id: "settings", icon: Settings, label: "Settings" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                  activeTab === tab.id 
                    ? "bg-accent/10 text-accent" 
                    : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1080px] mx-auto px-4 py-8">
        {activeTab === "home" && (
          <div className="space-y-6 animate-fade-in">
            {!selectedProject ? (
              <>
                {/* Upload Zone */}
                <div 
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  className={cn(
                    "relative border-2 border-dashed rounded-20 p-12 text-center transition-all duration-200",
                    dragActive 
                      ? "border-accent bg-accent/5" 
                      : "border-border-default bg-bg-raised hover:border-border-strong"
                  )}
                >
                  <input 
                    type="file" 
                    accept="video/*" 
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    className="hidden"
                    id="video-upload"
                  />
                  <label htmlFor="video-upload" className="cursor-pointer block">
                    <div className="w-16 h-16 mx-auto mb-4 bg-bg-base rounded-2xl flex items-center justify-center border border-border-default">
                      <Upload className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Drop your video here</h3>
                    <p className="text-text-secondary text-sm mb-4">or click to browse files</p>
                    <p className="text-text-tertiary text-xs">Supports MP4, MOV, WebM up to 500MB</p>
                  </label>
                </div>

                {/* Projects List */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">Your Projects</h2>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
                        <input
                          type="text"
                          placeholder="Search projects..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9 pr-4 h-9 bg-bg-raised border border-border-default rounded-lg text-sm focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all w-48"
                        />
                      </div>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="h-9 px-3 bg-bg-raised border border-border-default rounded-lg text-sm focus:border-accent outline-none cursor-pointer"
                      >
                        <option value="date">Sort by Date</option>
                        <option value="name">Sort by Name</option>
                        <option value="duration">Sort by Duration</option>
                      </select>
                    </div>
                  </div>

                  {filteredProjects.length === 0 ? (
                    <div className="text-center py-16 bg-bg-raised rounded-20 border border-border-default">
                      <FileVideo className="w-12 h-12 mx-auto mb-4 text-text-tertiary" />
                      <h3 className="text-lg font-medium mb-2">No projects yet</h3>
                      <p className="text-text-secondary text-sm mb-4">Upload your first video to get started</p>
                      <button 
                        onClick={() => document.getElementById("video-upload")?.click()}
                        className="px-4 py-2 bg-white text-black rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                      >
                        Upload Video
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredProjects.map((project, idx) => (
                        <div
                          key={project.id}
                          onClick={() => setSelectedProject(project)}
                          className="group bg-bg-raised rounded-xl border border-border-default p-4 cursor-pointer hover:border-border-strong hover:bg-bg-hover transition-all duration-200 animate-slide-up"
                          style={{ animationDelay: `${idx * 50}ms` }}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="w-10 h-10 bg-bg-base rounded-lg flex items-center justify-center border border-border-default">
                              <Film className="w-5 h-5 text-accent" />
                            </div>
                            {project.status === "completed" ? (
                              <CheckCircle2 className="w-5 h-5 text-success" />
                            ) : project.status === "error" ? (
                              <AlertCircle className="w-5 h-5 text-error" />
                            ) : (
                              <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                            )}
                          </div>
                          <h3 className="font-medium text-sm mb-1 truncate text-balance">{project.name}</h3>
                          <div className="flex items-center gap-3 text-xs text-text-secondary">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDuration(project.duration)}
                            </span>
                            <span>{project.chapters.length} chapters</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Project Detail View */
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setSelectedProject(null)}
                    className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <ArrowUpDown className="w-4 h-4 rotate-90" />
                    Back to projects
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowExportModal(true)}
                      disabled={selectedProject.chapters.length === 0}
                      className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-full text-sm font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                    <button
                      onClick={() => deleteProject(selectedProject.id)}
                      className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="bg-bg-raised rounded-20 border border-border-default p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h1 className="text-2xl font-semibold mb-2 text-balance">{selectedProject.name}</h1>
                      <div className="flex items-center gap-4 text-sm text-text-secondary">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatDuration(selectedProject.duration)}
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          {selectedProject.chapters.length} chapters
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(selectedProject.uploadedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {selectedProject.status === "processing" && (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 text-accent rounded-full text-sm">
                        <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                        Analyzing...
                      </div>
                    )}
                  </div>

                  {selectedProject.chapters.length === 0 ? (
                    <div className="text-center py-12 bg-bg-base rounded-xl border border-border-default border-dashed">
                      <Sparkles className="w-12 h-12 mx-auto mb-4 text-text-tertiary" />
                      <h3 className="text-lg font-medium mb-2">AI Analysis in Progress</h3>
                      <p className="text-text-secondary text-sm">We're analyzing your video to detect scene transitions and topic shifts</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedProject.chapters.map((chapter, idx) => (
                        <div
                          key={chapter.id}
                          className="group flex items-center gap-4 p-4 bg-bg-base rounded-xl border border-border-default hover:border-border-strong transition-all"
                        >
                          <div className="w-12 h-12 bg-bg-raised rounded-lg flex items-center justify-center text-accent font-mono text-sm tabular-nums">
                            {formatYouTubeTimestamp(chapter.timestamp)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium mb-0.5 truncate">{chapter.title}</h4>
                            {chapter.description && (
                              <p className="text-sm text-text-secondary truncate">{chapter.description}</p>
                            )}
                          </div>
                          <button
                            onClick={() => deleteChapter(selectedProject.id, chapter.id)}
                            className="opacity-0 group-hover:opacity-100 p-2 text-text-tertiary hover:text-error transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-2xl font-semibold mb-6">Dashboard</h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-bg-raised rounded-xl border border-border-default p-6">
                <div className="text-text-secondary text-sm mb-2">Total Projects</div>
                <div className="text-3xl font-semibold tabular-nums">{projects.length}</div>
              </div>
              <div className="bg-bg-raised rounded-xl border border-border-default p-6">
                <div className="text-text-secondary text-sm mb-2">Total Chapters</div>
                <div className="text-3xl font-semibold tabular-nums text-accent">{totalChapters}</div>
              </div>
              <div className="bg-bg-raised rounded-xl border border-border-default p-6">
                <div className="text-text-secondary text-sm mb-2">Completed</div>
                <div className="text-3xl font-semibold tabular-nums text-success">{completedProjects}</div>
              </div>
              <div className="bg-bg-raised rounded-xl border border-border-default p-6">
                <div className="text-text-secondary text-sm mb-2">Avg Chapters/Video</div>
                <div className="text-3xl font-semibold tabular-nums">
                  {projects.length > 0 ? Math.round(totalChapters / projects.length) : 0}
                </div>
              </div>
            </div>

            <div className="bg-bg-raised rounded-20 border border-border-default p-6">
              <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
              {projects.length === 0 ? (
                <div className="text-center py-8 text-text-secondary">
                  No activity yet. Upload your first video to see statistics.
                </div>
              ) : (
                <div className="space-y-3">
                  {projects.slice(0, 5).map(project => (
                    <div key={project.id} className="flex items-center justify-between py-3 border-b border-border-default last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-bg-base rounded-lg flex items-center justify-center">
                          <Film className="w-4 h-4 text-accent" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{project.name}</div>
                          <div className="text-xs text-text-secondary">
                            {new Date(project.uploadedAt).toLocaleDateString()} • {project.chapters.length} chapters
                          </div>
                        </div>
                      </div>
                      <span className={cn(
                        "text-xs px-2 py-1 rounded-full",
                        project.status === "completed" ? "bg-success/10 text-success" :
                        project.status === "error" ? "bg-error/10 text-error" :
                        "bg-accent/10 text-accent"
                      )}>
                        {project.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-2xl space-y-6 animate-fade-in">
            <h1 className="text-2xl font-semibold mb-6">Settings</h1>
            
            <div className="bg-bg-raised rounded-20 border border-border-default p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Display Name</label>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-bg-base rounded-full flex items-center justify-center border border-border-default">
                    <User className="w-5 h-5 text-text-secondary" />
                  </div>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="flex-1 h-10 px-3 bg-bg-base border border-border-default rounded-lg focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-border-default">
                <div>
                  <div className="font-medium mb-1">Dark Mode</div>
                  <div className="text-sm text-text-secondary">Always on for ChapterStamp</div>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    darkMode ? "bg-accent" : "bg-bg-hover"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                    darkMode ? "left-7" : "left-1"
                  )}>
                    {darkMode ? <Moon className="w-3 h-3 text-bg-base m-0.5" /> : <Sun className="w-3 h-3 text-bg-base m-0.5" />}
                  </div>
                </button>
              </div>

              <div className="pt-4 border-t border-border-default">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(projects, null, 2));
                    showToast("Data exported to clipboard", "success");
                  }}
                  className="flex items-center gap-2 px-4 py-2 border border-border-default rounded-lg hover:bg-bg-hover transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  Export All Data
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Export Modal */}
      {showExportModal && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-bg-raised rounded-20 border border-border-default p-6 w-full max-w-lg mx-4 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Export Chapters</h3>
              <button onClick={() => setShowExportModal(false)} className="p-1 hover:bg-bg-hover rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="bg-bg-base rounded-xl border border-border-default p-4 mb-4">
              <div className="text-xs text-text-secondary mb-2">YouTube Format:</div>
              <pre className="text-sm font-mono text-text-primary whitespace-pre-wrap">
                {selectedProject.chapters.map(c => 
                  `${formatYouTubeTimestamp(c.timestamp)} ${c.title}`
                ).join("\n")}
              </pre>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => exportYouTubeChapters(selectedProject)}
                className="flex-1 py-2.5 bg-white text-black rounded-full font-medium hover:bg-gray-200 transition-all active:scale-95"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={() => setShowExportModal(false)}
                className="flex-1 py-2.5 border border-border-default rounded-full font-medium hover:bg-bg-hover transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg animate-slide-in-right",
              toast.type === "success" ? "bg-bg-raised border-success/50 text-success" :
              toast.type === "error" ? "bg-bg-raised border-error/50 text-error" :
              "bg-bg-raised border-border-default text-text-primary"
            )}
          >
            {toast.type === "success" ? <CheckCircle2 className="w-5 h-5" /> :
             toast.type === "error" ? <AlertCircle className="w-5 h-5" /> :
             <Sparkles className="w-5 h-5" />}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Calendar({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}