import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Upload,
  FileText,
  Zap,
  TrendingUp,
  BarChart3,
  Hash,
  Image as ImageIcon,
  Type as TypeIcon,
  Sparkles,
  ChevronRight,
  Loader2,
  AlertCircle,
  Scissors,
  Layers,
  Music,
  Video,
  Play,
  ArrowRight,
  Sun,
  Moon,
  Copy,
  Check,
  Share2,
  HelpCircle,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Send,
  Globe,
  RefreshCw
} from 'lucide-react';
import {
  History,
  Save,
  Trash2,
  ExternalLink,
  User,
  LogOut,
  LogIn,
  Plus,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeVideoContent, generateThumbnailOptions, analyzeFeedback } from './services/geminiService';
import { AnalysisResult, SavedAnalysis } from './types';
import { cn } from './lib/utils';
import { auth, signInWithGoogle, signUpWithEmail, signInWithEmail, signOut, saveAnalysis, getUserAnalyses, db, updateAnalysisPublicStatus, handleGoogleRedirect, testFirebaseConnection } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, deleteDoc, getDocFromServer } from 'firebase/firestore';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';
import ReactMarkdown from 'react-markdown';

const LoadingTips = ({ progress, uploadProgress }: { progress: number, uploadProgress: number }) => {
  const { t } = useTranslation();
  const tips = [
    t('tip_hook'),
    t('tip_retention'),
    t('tip_audio'),
    t('tip_pacing'),
    t('tip_call_to_action'),
    t('tip_thumbnail'),
    t('tip_trends'),
    t('tip_lighting')
  ];

  const [currentTip, setCurrentTip] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [tips.length]);

  return (
    <div className="w-full space-y-6">
      <div className="relative h-24 flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTip}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1, y: -20 }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            <div className="flex items-center gap-2 mb-2 opacity-60">
              <Sparkles className="w-3 h-3 text-white" />
              <span className="text-[10px] uppercase font-black tracking-[0.2em]">{t('growth_tip')}</span>
            </div>
            <p className="text-sm md:text-base font-bold leading-tight max-w-xs drop-shadow-lg">
              {tips[currentTip]}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="space-y-6">
        {/* Upload Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-[10px] uppercase font-black tracking-widest opacity-60">{t('upload_progress')}</span>
            <span className="text-xl font-black tracking-tighter">{uploadProgress}%</span>
          </div>
          <div className="relative h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${uploadProgress}%` }}
              className="absolute inset-y-0 left-0 bg-blue-500/50"
            />
          </div>
        </div>

        {/* Analysis Progress */}
        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-black tracking-widest opacity-60">{t('analysis_progress')}</span>
              <span className="text-2xl font-black tracking-tighter">{progress}%</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase font-black tracking-widest opacity-60">{t('viral_potential')}</span>
              <span className="text-2xl font-black tracking-tighter text-white/90">
                {progress < 30 ? t('scanning') : progress < 60 ? t('analyzing') : progress < 90 ? t('predicting') : t('finalizing')}
              </span>
            </div>
          </div>

          <div className="relative h-4 bg-white/10 rounded-full overflow-hidden border border-white/10 backdrop-blur-md">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-white/40 via-white to-white/40 shadow-[0_0_20px_rgba(255,255,255,0.6)]"
            >
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent w-1/2"
              />
            </motion.div>
          </div>

          <div className="flex justify-between opacity-40 text-[8px] uppercase font-black tracking-widest">
            <span>{t('start')}</span>
            <span>{t('processing')}</span>
            <span>{t('viral_engine')}</span>
            <span>{t('complete')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoTooltip = ({ content }: { content: string }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-block ml-1.5 group">
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="cursor-help opacity-40 hover:opacity-100 transition-opacity"
      >
        <HelpCircle className="w-3 h-3" />
      </div>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            className="absolute z-[100] bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 glass-card rounded-xl text-[10px] leading-relaxed shadow-2xl border border-white/10 backdrop-blur-xl"
          >
            {content}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-white/10" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FeedbackSection = ({ sectionId }: { sectionId: string }) => {
  const [rating, setRating] = useState<'up' | 'down' | null>(null);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackResponse, setFeedbackResponse] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!rating && !comment) return;
    setIsSubmitting(true);
    try {
      // Simulate sending feedback to a backend or processing it via LLM
      // In a real app, this would call an API
      const response = await analyzeFeedback(sectionId, rating, comment);
      setFeedbackResponse(response);
      setComment('');
    } catch (err) {
      console.error("Feedback error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (feedbackResponse) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10"
      >
        <p className="text-[10px] italic opacity-60 text-center">
          "{feedbackResponse}"
        </p>
      </motion.div>
    );
  }

  return (
    <div className="mt-6 pt-4 border-t border-white/5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-[8px] font-black uppercase tracking-widest opacity-30">Rate this section</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRating('up')}
              className={cn(
                "p-1.5 rounded-lg transition-all",
                rating === 'up' ? "bg-green-500/20 text-green-400" : "hover:bg-white/5 opacity-40 hover:opacity-100"
              )}
            >
              <ThumbsUp className="w-3 h-3" />
            </button>
            <button
              onClick={() => setRating('down')}
              className={cn(
                "p-1.5 rounded-lg transition-all",
                rating === 'down' ? "bg-red-500/20 text-red-400" : "hover:bg-white/5 opacity-40 hover:opacity-100"
              )}
            >
              <ThumbsDown className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Any specific feedback?"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-[10px] focus:outline-none focus:border-white/20 transition-all"
            />
            <MessageSquare className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 opacity-20" />
          </div>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || (!rating && !comment)}
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition-all disabled:opacity-20"
          >
            {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'analyze' | 'history'>('analyze');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [history, setHistory] = useState<SavedAnalysis[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [competitorUrls, setCompetitorUrls] = useState<string[]>([]);
  const [newCompetitorUrl, setNewCompetitorUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const [inputMode, setInputMode] = useState<'video' | 'text'>('video');
  const [transcript, setTranscript] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generatedThumbnails, setGeneratedThumbnails] = useState<Record<number, { url: string, style: string }[]>>({});
  const [selectedThumbnailIndex, setSelectedThumbnailIndex] = useState<Record<number, number>>({});
  const [isGeneratingThumbnail, setIsGeneratingThumbnail] = useState<number | null>(null);
  const [selectedTimelinePoint, setSelectedTimelinePoint] = useState<number | null>(0);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [showMetrics, setShowMetrics] = useState(false);
  const [metrics, setMetrics] = useState({
    likes: '',
    comments: '',
    shares: '',
    watchTime: ''
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved as 'light' | 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });
  const [isLogoHighlighted, setIsLogoHighlighted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log('Initializing authentication...');
        const testResult = await testFirebaseConnection();
        console.log('Firebase test result:', testResult);

        await handleGoogleRedirect();
      } catch (error) {
        console.error('Error during auth initialization:', error);
      }
    };

    initializeAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log('Auth state changed:', currentUser ? 'User logged in' : 'User logged out', currentUser);
      setUser(currentUser);
      if (currentUser) {
        fetchHistory(currentUser.uid);
      } else {
        setHistory([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchHistory = async (userId: string) => {
    setIsHistoryLoading(true);
    try {
      const data = await getUserAnalyses(userId);
      setHistory(data);
    } catch (err) {
      console.error("Fetch history error:", err);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareId = params.get('share');
    if (shareId) {
      loadSharedAnalysis(shareId);
    }
  }, []);

  const loadSharedAnalysis = async (id: string) => {
    setIsAnalyzing(true);
    setLoadingMessage("Loading shared analysis...");
    try {
      const docRef = doc(db, 'analyses', id);
      const docSnap = await getDocFromServer(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as SavedAnalysis;
        setResult(data.result);
        setCompetitorUrls(data.competitorUrls || []);

        if (data.selectedThumbnails) {
          const thumbs: Record<number, { url: string, style: string }[]> = {};
          const indices: Record<number, number> = {};
          Object.entries(data.selectedThumbnails).forEach(([index, url]) => {
            thumbs[parseInt(index)] = [{ url, style: 'Shared Thumbnail' }];
            indices[parseInt(index)] = 0;
          });
          setGeneratedThumbnails(thumbs);
          setSelectedThumbnailIndex(indices);
        }

        // Remove the share param from URL without refreshing
        window.history.replaceState({}, '', window.location.pathname);
      } else {
        setError("Shared analysis not found.");
      }
    } catch (err) {
      console.error("Load share error:", err);
      setError("Failed to load shared analysis.");
    } finally {
      setIsAnalyzing(false);
      setLoadingMessage('');
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Login error:", err);
      setError("Failed to sign in with Google.");
    }
  };

  const handleEmailAuth = async () => {
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setIsAuthenticating(true);
    try {
      if (authMode === 'signup') {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      setEmail('');
      setPassword('');
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.code === 'auth/weak-password') {
        setError("Password should be at least 6 characters.");
      } else if (err.code === 'auth/email-already-in-use') {
        setError("An account with this email already exists.");
      } else if (err.code === 'auth/user-not-found') {
        setError("No account found with this email.");
      } else if (err.code === 'auth/wrong-password') {
        setError("Incorrect password.");
      } else {
        setError("Authentication failed. Please try again.");
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setResult(null);
      setActiveTab('analyze');
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const handleSave = async () => {
    if (!user || !result) return;
    setIsSaving(true);
    try {
      const topic = result.videoContentAnalysis.topic || "Untitled Analysis";
      const selectedThumbnails = {};
      Object.entries(generatedThumbnails).forEach(([index, options]) => {
        const idx = selectedThumbnailIndex[parseInt(index)] || 0;
        if (options[idx]) {
          selectedThumbnails[parseInt(index)] = options[idx].url;
        }
      });

      await saveAnalysis(user.uid, topic, result, competitorUrls, false, selectedThumbnails);
      setSaveSuccess(true);
      fetchHistory(user.uid);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Save error:", err);
      setError("Failed to save analysis.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    if (!result) return;
    setIsSharing(true);
    try {
      let shareId = '';
      // We always save it to ensure we have a link
      const topic = result.videoContentAnalysis.topic || "Shared Analysis";
      const selectedThumbnails = {};
      Object.entries(generatedThumbnails).forEach(([index, options]) => {
        const idx = selectedThumbnailIndex[parseInt(index)] || 0;
        if (options[idx]) {
          selectedThumbnails[parseInt(index)] = options[idx].url;
        }
      });

      shareId = await saveAnalysis(user?.uid || 'anonymous', topic, result, competitorUrls, true, selectedThumbnails);

      const shareUrl = `${window.location.origin}${window.location.pathname}?share=${shareId}`;

      if (navigator.share) {
        await navigator.share({
          title: `Viral Analysis - ${result.viralityScore.overall}/100`,
          text: `Check out this AI video analysis! Virality Score: ${result.viralityScore.overall}/100`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Share error:", err);
      setError("Failed to share analysis.");
    } finally {
      setIsSharing(false);
    }
  };

  const handleShareHistory = async (item: SavedAnalysis) => {
    setIsSharing(true);
    try {
      // Make it public so others can view it
      if (!item.isPublic) {
        await updateAnalysisPublicStatus(item.id, true);
        item.isPublic = true; // Update local state
      }

      const shareUrl = `${window.location.origin}${window.location.pathname}?share=${item.id}`;

      if (navigator.share) {
        await navigator.share({
          title: `Viral Analysis - ${item.result.viralityScore.overall}/100`,
          text: `Check out this AI video analysis! Virality Score: ${item.result.viralityScore.overall}/100`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Share history error:", err);
      setError("Failed to share analysis.");
    } finally {
      setIsSharing(false);
    }
  };

  const handleDeleteHistory = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'analyses', id));
      fetchHistory(user.uid);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const addCompetitorUrl = () => {
    if (!newCompetitorUrl) return;
    if (!newCompetitorUrl.startsWith('http')) {
      setError("Please enter a valid URL (starting with http:// or https://)");
      return;
    }
    setCompetitorUrls([...competitorUrls, newCompetitorUrl]);
    setNewCompetitorUrl('');
    setError(null);
  };

  const removeCompetitorUrl = (index: number) => {
    setCompetitorUrls(competitorUrls.filter((_, i) => i !== index));
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const copyToClipboard = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError(null);
    }
  };

  const toBase64 = (file: File, onProgress?: (progress: number) => void): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      if (onProgress) {
        reader.onprogress = (event) => {
          if (event.lengthComputable) {
            const pct = Math.round((event.loaded / event.total) * 100);
            onProgress(pct);
          }
        };
      }
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const generateContentHash = (input: string | File | null): string => {
    if (!input) return '';
    if (typeof input === 'string') {
      return `text_${input.length}_${input.slice(0, 50)}_${input.slice(-50)}`;
    }
    return `video_${input.name}_${input.size}_${input.lastModified}`;
  };

  const handleAnalyze = async (isDemo = false) => {
    if (!isDemo) {
      if (inputMode === 'video' && !file) {
        setError("Please upload a video file.");
        return;
      }
      if (inputMode === 'text' && !transcript.trim()) {
        setError("Please provide a transcript.");
        return;
      }
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setProgress(0);
    setUploadProgress(0);

    // Cache check
    const contentHash = isDemo ? 'demo' : generateContentHash(inputMode === 'video' ? file : transcript);
    if (!isDemo) {
      const cached = localStorage.getItem(`analysis_${contentHash}`);
      if (cached) {
        try {
          const cachedData = JSON.parse(cached);
          setResult(cachedData);
          setIsAnalyzing(false);
          return;
        } catch (e) {
          console.error("Cache parse error", e);
        }
      }
    }

    const steps = [
      { message: t('analyzing_video'), progress: 20 },
      { message: t('extracting_transcript'), progress: 40 },
      { message: t('generating_hook'), progress: 60 },
      { message: t('optimizing_growth'), progress: 80 },
      { message: t('finalizing_report'), progress: 95 }
    ];

    let stepIndex = 0;
    setLoadingMessage(steps[0].message);
    setProgress(steps[0].progress);

    const interval = setInterval(() => {
      if (stepIndex < steps.length - 1) {
        stepIndex++;
        setLoadingMessage(steps[stepIndex].message);
        setProgress(steps[stepIndex].progress);
      }
    }, 2500);

    try {
      if (isDemo) {
        // Instant demo data for testing
        await new Promise(r => setTimeout(r, 500));
        setUploadProgress(100);
        const demoData: AnalysisResult = {
          videoContentAnalysis: {
            topic: "AI Productivity Hacks",
            niche: "Tech & Education",
            emotions: ["Excitement", "Curiosity"],
            targetAudience: "Gen Z Professionals",
            keyMoments: ["0:05 - The Hook", "0:45 - The Reveal"],
            hooks: ["Visual Pattern Interruption", "Question Hook"],
            pacing: "Fast-paced, high energy",
            storytelling: "Problem-Solution framework",
            retentionPotential: "High (85%+)"
          },
          viralityScore: {
            overall: 92,
            breakdown: {
              hookStrength: 95,
              engagementPotential: 88,
              trendAlignment: 90,
              watchRetention: 85,
              shareability: 94
            }
          },
          hashtags: {
            viral: ["#ai", "#productivity", "#viral"],
            niche: ["#techhacks", "#aimarketing"],
            trending: ["#foryou", "#trending"],
            seo: ["how to use ai", "best ai tools 2026"]
          },
          thumbnailSuggestions: [
            {
              visualDescription: "Close up of shocked face with AI glow",
              textOverlay: "STOP WASTING TIME",
              emotionalTrigger: "Urgency"
            }
          ],
          viralTitleSuggestions: ["I found the ultimate AI hack", "Why you're using AI wrong"],
          hookImprovement: "Start with: 'You won't believe what this AI just did...'",
          growthSuggestions: {
            editing: "Add more jump cuts",
            hookOptimization: "Use a louder sound effect at 0:01",
            idealLength: "45 seconds",
            bestPostingTime: "6:00 PM EST",
            platformTweaks: "Add captions for TikTok",
            detailedEditingSuggestions: {
              jumpCuts: ["0:05 - Cut silence after hook", "0:15 - Tighten transition to first tip", "0:42 - Remove filler words before call to action"],
              transitions: ["0:01 - Zoom in on face", "0:10 - Slide transition to screen share", "0:35 - Whip pan to product close-up"],
              bRollIdeas: ["0:08 - Overlay 'AI' text graphic", "0:22 - Show screen recording of tool", "0:50 - End screen with social handles"],
              audioCues: ["0:00 - High energy background track", "0:05 - 'Whoosh' sound effect", "0:45 - Music swell for conclusion"]
            }
          },
          trendAlignment: "Matches the 'AI Tools' trend perfectly",
          engagementTimeline: [
            { time: "0s", score: 95, description: "Strong visual hook" },
            { time: "10s", score: 80, description: "Context setting" },
            { time: "20s", score: 85, description: "First major tip" },
            { time: "30s", score: 75, description: "Transition" },
            { time: "40s", score: 90, description: "The 'Aha!' moment" },
            { time: "50s", score: 88, description: "Call to action" }
          ],
          engagementMetricsAnalysis: {
            likesAnalysis: "Your like-to-view ratio is above average, indicating strong content resonance.",
            commentsAnalysis: "Comments are low. Try asking a polarizing question in the first 5 seconds.",
            sharesAnalysis: "Shareability is high due to the 'saveable' nature of the tips provided.",
            watchTimeAnalysis: "Drop-off occurs at 0:25. Tighten the transition between the hook and the first tip.",
            overallEngagementStrategy: "Focus on community building by replying to every comment in the first hour."
          },
          viralInsights: {
            summary: "This video has exceptional pacing and a strong visual hook that will perform well on TikTok.",
            biggestBlocker: "Low comment engagement in the first 10 seconds.",
            viralityReason: "High shareability of the productivity tips provided."
          },
          graphReview: {
            score: 88,
            reviewText: "The engagement graph shows a very strong initial hook with minor drop-offs during transitions.",
            improvementTip: "Try adding a pattern interrupt at the 25-second mark to maintain the high interest level."
          },
          drawbacks: {
            content: "The content lacks a clear 'Aha!' moment early on, which might cause viewers to lose interest before the main value is delivered.",
            video: "The lighting is inconsistent in the second half, which reduces the overall professional quality of the video."
          },
          trendSuggestions: {
            audio: ["'Million Dollar Baby' - Tommy Richman", "'A Bar Song (Tipsy)' - Shaboozey"],
            visualEffects: ["Dynamic Text Overlays", "VHS Retro Filter"]
          },
          competitorComparison: {
            strengths: ["Higher production quality", "More specific actionable tips", "Better visual storytelling"],
            weaknesses: ["Slower pacing in the intro", "Less engaging thumbnail", "Fewer trending audio cues"],
            opportunities: ["Focus on the 'hidden' features competitors missed", "Use a more relatable, casual tone", "Leverage the 'productivity' trend with a unique twist"],
            actionableTips: ["Cut the first 3 seconds", "Add a 'Shocked' face to the thumbnail", "Use the 'Aesthetic' Lo-Fi audio track"]
          },
          globalBenchmarking: {
            percentile: 94,
            averageScoreInNiche: 68,
            topPerformingTrends: ["AI Productivity Hacks", "Minimalist Workspace", "Gen Z Career Advice"],
            userGrowthComparison: 12.5,
            totalUsersAnalyzed: 214582
          }
        };
        setResult(demoData);
        setGeneratedThumbnails({});
        return;
      } else {
        let analysisInput: any = {};
        if (inputMode === 'video' && file) {
          setLoadingMessage("Encoding video for AI...");
          if (file.size > 50 * 1024 * 1024 * 1024) {
            throw new Error("Video file is too large (>50GB).");
          }
          const base64 = await toBase64(file, (p) => setUploadProgress(p));
          analysisInput = { videoBase64: base64, mimeType: file.type };
        } else {
          setUploadProgress(100);
          analysisInput = { transcript };
        }

        if (showMetrics) {
          analysisInput.metrics = {
            likes: parseInt(metrics.likes) || 0,
            comments: parseInt(metrics.comments) || 0,
            shares: parseInt(metrics.shares) || 0,
            watchTime: metrics.watchTime
          };
        }

        analysisInput.competitorUrls = competitorUrls;

        setLoadingMessage("AI is analyzing your content...");
        const data = await analyzeVideoContent(analysisInput);

        if (!data) throw new Error("AI analysis failed. Please try again.");
        setResult(data);
        if (!isDemo) {
          localStorage.setItem(`analysis_${contentHash}`, JSON.stringify(data));
        }
        setSelectedTimelinePoint(0);
        setGeneratedThumbnails({});
      }

      // Scroll to results
      setTimeout(() => {
        window.scrollTo({ top: 500, behavior: 'smooth' });
      }, 200);

    } catch (err: any) {
      console.error("Analysis Error:", err);
      setError(err.message || "Failed to analyze. Try a shorter video or transcript.");
    } finally {
      setIsAnalyzing(false);
      clearInterval(interval);
      setLoadingMessage('');
    }
  };

  const handleGenerateThumbnail = async (index: number, description: string) => {
    if (!result) return;
    setIsGeneratingThumbnail(index);
    try {
      const options = await generateThumbnailOptions(description, result.videoContentAnalysis.topic);
      setGeneratedThumbnails(prev => ({ ...prev, [index]: options }));
      setSelectedThumbnailIndex(prev => ({ ...prev, [index]: 0 }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingThumbnail(null);
    }
  };

  const chartData = result ? [
    { subject: 'Hook Strength', A: result.viralityScore.breakdown.hookStrength, fullMark: 100 },
    { subject: 'Engagement', A: result.viralityScore.breakdown.engagementPotential, fullMark: 100 },
    { subject: 'Trend Alignment', A: result.viralityScore.breakdown.trendAlignment, fullMark: 100 },
    { subject: 'Retention', A: result.viralityScore.breakdown.watchRetention, fullMark: 100 },
    { subject: 'Shareability', A: result.viralityScore.breakdown.shareability, fullMark: 100 },
  ] : [];

  const LanguageSelector = () => {
    const languages = [
      { code: 'en', name: 'English', flag: '🇺🇸' },
      { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
      { code: 'te', name: 'Telugu', flag: '🇮🇳' },
      { code: 'es', name: 'Spanish', flag: '🇪🇸' },
      { code: 'fr', name: 'French', flag: '🇫🇷' },
      { code: 'de', name: 'German', flag: '🇩🇪' },
      { code: 'it', name: 'Italian', flag: '🇮🇹' },
      { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
      { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
      { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
      { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
      { code: 'ru', name: 'Russian', flag: '🇷🇺' },
      { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    ];

    return (
      <div className="flex items-center gap-2">
        <select
          value={i18n.language}
          onChange={(e) => i18n.changeLanguage(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white/70 focus:outline-none focus:ring-1 focus:ring-purple-500/50 transition-all cursor-pointer hover:bg-white/10"
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code} className="bg-[#050505] text-white">
              {lang.flag} {lang.name}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-[#3B82F6] selection:text-white relative overflow-hidden transition-colors duration-300">
      {/* Dynamic Background */}
      <div className="atmosphere" />
      <div className="atmosphere-glow" />

      {/* Header */}
      <header className="border-b border-border p-4 md:p-6 flex justify-between items-center sticky top-0 bg-background/40 backdrop-blur-xl z-50 transition-colors duration-300">
        <div
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setIsLogoHighlighted(!isLogoHighlighted)}
        >
          <div className="w-7 h-7 md:w-8 md:h-8 bg-[#3B82F6] rounded-sm flex items-center justify-center group-hover:scale-110 transition-transform">
            <Zap className="text-white w-4 h-4 md:w-5 md:h-5 fill-current" />
          </div>
          <div className="flex flex-col -space-y-1">
            <div className="flex">
              {t('app_name').split("").map((char, index) => (
                <motion.span
                  key={index}
                  initial={false}
                  animate={{
                    color: isLogoHighlighted ? "#3B82F6" : "currentColor",
                    textShadow: isLogoHighlighted ? "0 0 8px rgba(59, 130, 246, 0.5)" : "none",
                    y: isLogoHighlighted ? [0, -4, 0] : 0
                  }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.03,
                    y: {
                      repeat: isLogoHighlighted ? Infinity : 0,
                      duration: 1,
                      repeatType: "reverse"
                    }
                  }}
                  className={cn(
                    "text-xl md:text-2xl font-black tracking-tighter uppercase italic inline-block",
                    char === " " && "mr-1.5"
                  )}
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 italic">{t('tagline')}</span>
          </div>
          <div className="ml-4">
            <LanguageSelector />
          </div>
          <div className="hidden sm:flex items-center px-2 py-0.5 bg-foreground/10 rounded-full border border-border">
            <Sparkles className="w-3 h-3 text-[#3B82F6] mr-1" />
            <span className="text-[8px] font-black uppercase tracking-widest opacity-60">LLM Powered</span>
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-8">
          <nav className="hidden md:flex items-center bg-foreground/5 rounded-full p-1 border border-border">
            <button
              onClick={() => setActiveTab('analyze')}
              className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                activeTab === 'analyze' ? "bg-background text-[#3B82F6] shadow-sm" : "text-foreground/40 hover:text-foreground"
              )}
            >
              <Zap className="w-3 h-3" />
              Analyze
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                activeTab === 'history' ? "bg-background text-[#3B82F6] shadow-sm" : "text-foreground/40 hover:text-foreground"
              )}
            >
              <History className="w-3 h-3" />
              History
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 md:w-5 md:h-5" />
              ) : (
                <Sun className="w-4 h-4 md:w-5 md:h-5" />
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-border">
                <div className="hidden sm:block text-right">
                  <p className="text-[9px] font-black uppercase tracking-wider">{user.displayName}</p>
                  <button
                    onClick={handleLogout}
                    className="text-[8px] font-bold text-red-500 uppercase tracking-widest hover:underline block ml-auto"
                  >
                    Sign Out
                  </button>
                </div>
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-border" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#3B82F6] flex items-center justify-center text-white font-bold text-xs">
                    {user.displayName?.[0] || 'U'}
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-[#3B82F6] text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-[#2563EB] transition-all shadow-lg shadow-blue-500/20"
              >
                <LogIn className="w-3 h-3" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 lg:p-12 relative z-10">
        {activeTab === 'analyze' ? (
          <>
            {/* Hero Section */}
            {!result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12 md:mb-20"
              >
                <h1 className="text-[14vw] sm:text-[12vw] lg:text-[120px] leading-[0.85] font-black uppercase tracking-tighter mb-6 md:mb-8">
                  {t('predict_virality')}
                </h1>
                <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 mb-8 md:mb-12">
                  <p className="max-w-xl text-base md:text-lg opacity-60">
                    {t('hero_description')}
                  </p>
                  <div className="flex -space-x-3 items-center">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-foreground/10 overflow-hidden">
                        <img src={`https://picsum.photos/seed/user${i}/100/100`} alt="User" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                    <div className="pl-6">
                      <p className="text-[10px] font-black uppercase tracking-widest text-[#3B82F6]">{t('trust_count')}</p>
                      <p className="text-[8px] font-bold uppercase tracking-widest opacity-40">{t('trust_sub')}</p>
                    </div>
                  </div>
                </div>

                {/* Input Toggle */}
                <div className="flex p-1 bg-foreground/5 rounded-full w-fit mb-6 md:mb-8 border border-border">
                  <button
                    onClick={() => setInputMode('video')}
                    className={cn(
                      "px-4 md:px-6 py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all",
                      inputMode === 'video' ? "bg-foreground text-background shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.2)]" : "opacity-50 hover:opacity-100"
                    )}
                  >
                    {t('video_upload')}
                  </button>
                  <button
                    onClick={() => setInputMode('text')}
                    className={cn(
                      "px-4 md:px-6 py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all",
                      inputMode === 'text' ? "bg-foreground text-background shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.2)]" : "opacity-50 hover:opacity-100"
                    )}
                  >
                    {t('transcript')}
                  </button>
                </div>

                {/* Input Area */}
                <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                  <div className="space-y-6">
                    {inputMode === 'video' ? (
                      <motion.div
                        whileHover={{ scale: 1.01, backgroundColor: theme === 'dark' ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)" }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="glass-card rounded-3xl p-8 md:p-12 flex flex-col items-center justify-center gap-4 cursor-pointer border border-border hover:border-[#3B82F6]/50 transition-colors group relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="video/*"
                          className="hidden"
                        />
                        <motion.div
                          initial={false}
                          animate={{ scale: file ? 1.1 : 1 }}
                          className="w-12 h-12 md:w-16 md:h-16 bg-[#3B82F6]/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_30px_rgba(59,130,246,0.1)] relative z-10"
                        >
                          <Upload className={cn("w-6 h-6 md:w-8 md:h-8 transition-colors", file ? (theme === 'dark' ? "text-white" : "text-black") : "text-[#3B82F6]")} />
                        </motion.div>
                        <div className="text-center relative z-10">
                          <p className="font-bold text-base md:text-lg transition-colors group-hover:text-[#3B82F6]">
                            {file ? file.name : t('drop_video')}
                          </p>
                          <p className="opacity-40 text-xs md:text-sm">{t('file_types')}</p>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="relative group">
                        <motion.div
                          initial={false}
                          animate={{
                            opacity: transcript ? 1 : 0.5,
                            scale: 1
                          }}
                          className="absolute -inset-0.5 bg-gradient-to-r from-[#3B82F6]/20 to-[#3B82F6]/0 rounded-3xl blur opacity-0 group-focus-within:opacity-100 transition-opacity"
                        />
                        <textarea
                          value={transcript}
                          onChange={(e) => setTranscript(e.target.value)}
                          placeholder={t('transcript_placeholder')}
                          className="w-full h-[250px] md:h-[300px] bg-foreground/5 border border-border rounded-3xl p-6 focus:outline-none focus:border-[#3B82F6]/50 focus:bg-foreground/[0.07] transition-all resize-none font-mono text-sm backdrop-blur-md relative z-10 text-foreground"
                        />
                      </div>
                    )}

                    {/* Competitor Analysis Section */}
                    <div className="glass-card rounded-3xl p-6 md:p-8 border border-border space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-[#3B82F6]" />
                          <h3 className="text-xs font-black uppercase tracking-widest opacity-60 italic">{t('competitor_analysis')}</h3>
                        </div>
                        <InfoTooltip content="Add URLs of videos from your competitors. The AI will compare your content and provide strategies to outperform them." />
                      </div>

                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            value={newCompetitorUrl}
                            onChange={(e) => setNewCompetitorUrl(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && addCompetitorUrl()}
                            placeholder={t('competitor_placeholder')}
                            className="w-full bg-foreground/5 border border-border rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-[#3B82F6]/50 transition-all"
                          />
                        </div>
                        <button
                          onClick={addCompetitorUrl}
                          className="px-4 py-3 bg-[#3B82F6] text-white rounded-xl hover:bg-[#2563EB] transition-all flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {competitorUrls.length > 0 && (
                        <div className="space-y-2 mt-4">
                          {competitorUrls.map((url, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-foreground/5 rounded-xl border border-border group">
                              <div className="flex items-center gap-2 overflow-hidden">
                                <ExternalLink className="w-3 h-3 text-[#3B82F6] flex-shrink-0" />
                                <span className="text-[10px] opacity-60 truncate">{url}</span>
                              </div>
                              <button
                                onClick={() => removeCompetitorUrl(index)}
                                className="p-1 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Engagement Metrics Toggle */}
                    <div className="pt-4">
                      <button
                        onClick={() => setShowMetrics(!showMetrics)}
                        className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest opacity-50 hover:opacity-100 transition-opacity"
                      >
                        <BarChart3 className="w-4 h-4" />
                        {showMetrics ? t('hide_metrics') : t('add_metrics')}
                      </button>

                      <AnimatePresence>
                        {showMetrics && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 p-6 glass-card rounded-2xl border border-border">
                              <div className="space-y-2">
                                <label className="text-[8px] uppercase font-black tracking-widest opacity-40">{t('likes')}</label>
                                <input
                                  type="number"
                                  value={metrics.likes}
                                  onChange={(e) => setMetrics({ ...metrics, likes: e.target.value })}
                                  placeholder="0"
                                  className="w-full bg-foreground/5 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#3B82F6]/50"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[8px] uppercase font-black tracking-widest opacity-40">{t('comments')}</label>
                                <input
                                  type="number"
                                  value={metrics.comments}
                                  onChange={(e) => setMetrics({ ...metrics, comments: e.target.value })}
                                  placeholder="0"
                                  className="w-full bg-foreground/5 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#3B82F6]/50"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[8px] uppercase font-black tracking-widest opacity-40">{t('shares')}</label>
                                <input
                                  type="number"
                                  value={metrics.shares}
                                  onChange={(e) => setMetrics({ ...metrics, shares: e.target.value })}
                                  placeholder="0"
                                  className="w-full bg-foreground/5 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#3B82F6]/50"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[8px] uppercase font-black tracking-widest opacity-40">{t('watch_time')}</label>
                                <input
                                  type="text"
                                  value={metrics.watchTime}
                                  onChange={(e) => setMetrics({ ...metrics, watchTime: e.target.value })}
                                  placeholder="e.g. 1:30"
                                  className="w-full bg-foreground/5 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#3B82F6]/50"
                                />
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {isAnalyzing ? (
                        <div className="bg-[#3B82F6] text-white font-black uppercase py-8 md:py-12 rounded-3xl flex flex-col items-center justify-center gap-8 opacity-95 group shadow-[0_20px_60px_rgba(59,130,246,0.3)] border border-white/20 relative overflow-hidden">
                          {/* Animated background elements */}
                          <motion.div
                            animate={{
                              scale: [1, 1.2, 1],
                              rotate: [0, 90, 0],
                              opacity: [0.1, 0.2, 0.1]
                            }}
                            transition={{ duration: 10, repeat: Infinity }}
                            className="absolute -top-20 -right-20 w-64 h-64 bg-white rounded-full blur-3xl pointer-events-none"
                          />
                          <motion.div
                            animate={{
                              scale: [1.2, 1, 1.2],
                              rotate: [0, -90, 0],
                              opacity: [0.1, 0.15, 0.1]
                            }}
                            transition={{ duration: 12, repeat: Infinity }}
                            className="absolute -bottom-20 -left-20 w-64 h-64 bg-white rounded-full blur-3xl pointer-events-none"
                          />

                          <div className="flex flex-col items-center gap-8 w-full px-8 md:px-12 relative z-10">
                            <div className="flex flex-col items-center gap-4">
                              <div className="relative">
                                <Loader2 className="w-8 h-8 md:w-10 md:h-10 animate-spin text-white" />
                                <motion.div
                                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                                  transition={{ duration: 2, repeat: Infinity }}
                                  className="absolute inset-0 bg-white rounded-full blur-md"
                                />
                              </div>
                              <motion.span
                                animate={{ opacity: [0.6, 1, 0.6] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="text-lg md:text-xl tracking-tighter"
                              >
                                {loadingMessage || t('analyze') + "..."}
                              </motion.span>
                            </div>

                            <LoadingTips progress={progress} uploadProgress={uploadProgress} />

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsAnalyzing(false);
                                setLoadingMessage('');
                                setProgress(0);
                              }}
                              className="group/btn flex items-center gap-2 text-[10px] md:text-xs text-white/60 hover:text-white transition-colors mt-4 cursor-pointer"
                            >
                              <X className="w-3 h-3 group-hover/btn:rotate-90 transition-transform" />
                              <span className="uppercase font-black tracking-widest">Cancel Analysis</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          disabled={inputMode === 'video' ? !file : !transcript.trim()}
                          onClick={() => handleAnalyze(false)}
                          className="bg-[#3B82F6] text-white font-black uppercase py-4 md:py-6 rounded-2xl flex items-center justify-center gap-3 hover:bg-[#2563EB] transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-[0_10px_40px_rgba(59,130,246,0.2)] hover:shadow-[0_10px_50px_rgba(59,130,246,0.4)]"
                        >
                          <span className="text-sm md:text-base">{t('analyze')}</span>
                          <ArrowRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform" />
                        </button>
                      )}
                      <button
                        disabled={isAnalyzing}
                        onClick={() => handleAnalyze(true)}
                        className="bg-foreground/5 border border-border text-foreground font-black uppercase py-4 md:py-6 rounded-2xl flex items-center justify-center gap-3 hover:bg-foreground/10 transition-all group"
                      >
                        <span className="text-sm md:text-base">{t('quick_demo')}</span>
                        <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                      </button>
                    </div>

                    {error && (
                      <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-500 dark:text-red-400 text-sm backdrop-blur-md">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        {error}
                      </div>
                    )}
                  </div>

                  <div className="hidden lg:block space-y-8">
                    <div className="p-6 glass-card rounded-2xl">
                      <div className="flex items-center gap-3 mb-4">
                        <Sparkles className="text-[#3B82F6] w-5 h-5" />
                        <h3 className="font-bold uppercase tracking-wider text-sm">{t('ai_insights')}</h3>
                      </div>
                      <p className="opacity-40 text-sm leading-relaxed">
                        {t('ai_insights_desc')}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { icon: TrendingUp, label: t('trend_matching') },
                        { icon: BarChart3, label: t('retention_heatmap') },
                        { icon: Hash, label: t('smart_hashtags') },
                        { icon: TypeIcon, label: t('ctr_titles') }
                      ].map((item, i) => (
                        <div key={i} className="p-4 glass-card rounded-xl flex flex-col gap-3 hover:bg-foreground/[0.05] transition-colors">
                          <item.icon className="w-5 h-5 opacity-40" />
                          <span className="text-[10px] uppercase font-bold tracking-widest">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Results Section */}
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-12 pb-20"
                >
                  {/* Action Buttons */}
                  <div className="flex items-center justify-between mb-8">
                    <button
                      onClick={() => setResult(null)}
                      className="text-[10px] uppercase font-bold tracking-widest opacity-40 hover:opacity-100 flex items-center gap-2 transition-opacity"
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" />
                      New Analysis
                    </button>

                    {user && (
                      <button
                        onClick={handleSave}
                        disabled={isSaving || saveSuccess}
                        className={cn(
                          "flex items-center gap-2 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-lg",
                          saveSuccess
                            ? "bg-green-500 text-white shadow-green-500/20"
                            : "bg-[#3B82F6] text-white hover:bg-[#2563EB] shadow-blue-500/20 disabled:opacity-50"
                        )}
                      >
                        {isSaving ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : saveSuccess ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Save className="w-3 h-3" />
                        )}
                        {isSaving ? "Saving..." : saveSuccess ? "Saved!" : "Save Analysis"}
                      </button>
                    )}

                    <button
                      onClick={handleShare}
                      disabled={isSharing}
                      className={cn(
                        "flex items-center gap-2 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-lg",
                        shareSuccess
                          ? "bg-green-500 text-white shadow-green-500/20"
                          : "bg-foreground text-background hover:opacity-90 shadow-foreground/10 disabled:opacity-50"
                      )}
                    >
                      {isSharing ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : shareSuccess ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Share2 className="w-3 h-3" />
                      )}
                      {isSharing ? "Sharing..." : shareSuccess ? "Link Copied!" : "Share Analysis"}
                    </button>
                  </div>

                  {/* Top Section: Score & Chart */}
                  <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
                    <div className="lg:col-span-1 glass-card rounded-3xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden group bg-[#3B82F6] text-white">
                      <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors" />
                      <div>
                        <div className="flex items-center mb-2">
                          <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 block">{t('virality_score')}</span>
                          <InfoTooltip content="A weighted score predicting the likelihood of this content trending based on hook strength, retention potential, and trend alignment." />
                        </div>
                        <div className="flex items-baseline gap-2">
                          <h2 className="text-6xl md:text-8xl font-black text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">{result.viralityScore.overall}</h2>
                          <span className="text-xl md:text-2xl font-bold opacity-40">/100</span>
                        </div>
                      </div>
                      <div className="mt-6 md:mt-8">
                        <p className="text-xs md:text-sm opacity-80 leading-relaxed italic">
                          "This content has {result.viralityScore.overall > 70 ? 'high' : result.viralityScore.overall > 40 ? 'moderate' : 'low'} potential to trend on major platforms."
                        </p>
                      </div>
                      <FeedbackSection sectionId="virality-score" />
                    </div>

                    <div className="lg:col-span-2 glass-card rounded-3xl p-6 md:p-8 h-[300px] md:h-[400px]">
                      <div className="flex items-center mb-6">
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-40 block">{t('performance_breakdown')}</span>
                        <InfoTooltip content="A multi-dimensional view of how your content performs across key viral metrics." />
                      </div>
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                          <PolarGrid stroke={theme === 'dark' ? "#ffffff10" : "#00000010"} />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: theme === 'dark' ? '#ffffff40' : '#00000040', fontSize: 8, fontWeight: 'bold' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar
                            name="Score"
                            dataKey="A"
                            stroke="#3B82F6"
                            fill="#3B82F6"
                            fillOpacity={0.3}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                      <FeedbackSection sectionId="performance-breakdown" />
                    </div>
                  </div>

                  {/* AI Viral Insights & Graph Review */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {result.viralInsights && (
                      <div className="md:col-span-2 glass-card rounded-3xl p-6 md:p-8 border-l-4 border-white bg-[#3B82F6] text-white">
                        <div className="flex items-center gap-3 mb-4">
                          <Sparkles className="w-5 h-5 text-white" />
                          <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">{t('executive_summary')}</span>
                          <InfoTooltip content="A high-level overview of your content's potential and primary focus areas." />
                        </div>
                        <p className="text-lg font-medium leading-relaxed">{result.viralInsights.summary}</p>
                        <FeedbackSection sectionId="executive-summary" />
                      </div>
                    )}

                    {result.graphReview && (
                      <div className="glass-card rounded-3xl p-6 md:p-8 border-l-4 border-white bg-[#3B82F6] text-white">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-white" />
                            <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">{t('graph_review')}</span>
                          </div>
                          <div className="text-2xl font-black text-white">{result.graphReview.score}<span className="text-[10px] opacity-60">/100</span></div>
                        </div>
                        <p className="text-sm font-bold mb-2">{result.graphReview.reviewText}</p>
                        <div className="p-3 bg-white/10 rounded-xl border border-white/20">
                          <span className="text-[8px] uppercase font-black tracking-widest text-white mb-1 block">{t('improvement_tip')}</span>
                          <p className="text-[10px] opacity-90 leading-relaxed">{result.graphReview.improvementTip}</p>
                        </div>
                        <FeedbackSection sectionId="graph-review" />
                      </div>
                    )}
                  </div>

                  {/* Content & Video Drawbacks */}
                  {result.drawbacks && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="glass-card rounded-3xl p-6 md:p-8 border-l-4 border-red-400 bg-[#3B82F6] text-white">
                        <div className="flex items-center gap-3 mb-4">
                          <AlertCircle className="w-5 h-5 text-red-400" />
                          <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">{t('content_drawback')}</span>
                          <InfoTooltip content="A critical look at the content's storytelling or structure mistakes." />
                        </div>
                        <p className="text-sm font-medium leading-relaxed">{result.drawbacks.content}</p>
                        <FeedbackSection sectionId="content-drawback" />
                      </div>
                      <div className="glass-card rounded-3xl p-6 md:p-8 border-l-4 border-yellow-400 bg-[#3B82F6] text-white">
                        <div className="flex items-center gap-3 mb-4">
                          <Video className="w-5 h-5 text-yellow-400" />
                          <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">{t('video_drawback')}</span>
                          <InfoTooltip content="A critical look at technical or editing mistakes in the video." />
                        </div>
                        <p className="text-sm font-medium leading-relaxed">{result.drawbacks.video}</p>
                        <FeedbackSection sectionId="video-drawback" />
                      </div>
                    </div>
                  )}

                  {/* Trend Suggestions */}
                  {result.trendSuggestions && (
                    <div className="glass-card rounded-3xl p-6 md:p-8 border-l-4 border-white bg-[#3B82F6] text-white">
                      <div className="flex items-center gap-3 mb-6">
                        <Music className="w-5 h-5 text-white" />
                        <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">{t('trend_suggestions')}</span>
                        <InfoTooltip content="Specific trending audio and visual effects that align with your content to boost reach." />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-white/60 mb-3 block">{t('recommended_audio')}</span>
                          <div className="space-y-2">
                            {result.trendSuggestions.audio.map((track, i) => (
                              <div key={i} className="flex items-center gap-3 p-3 bg-white/10 rounded-xl border border-white/20">
                                <Music className="w-3 h-3 text-white/60" />
                                <p className="text-xs font-bold">{track}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-white/60 mb-3 block">{t('visual_effects')}</span>
                          <div className="space-y-2">
                            {result.trendSuggestions.visualEffects.map((effect, i) => (
                              <div key={i} className="flex items-center gap-3 p-3 bg-white/10 rounded-xl border border-white/20">
                                <Sparkles className="w-3 h-3 text-white/60" />
                                <p className="text-xs font-bold">{effect}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <FeedbackSection sectionId="trend-suggestions" />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4">
                      {/* Existing insights moved or kept? The user said "above the features" */}
                      {/* I'll keep the blockers/drivers here but update their colors if needed */}
                    </div>
                    <div className="space-y-4">
                      <div className="glass-card rounded-2xl p-5 border-l-4 border-red-400 bg-[#3B82F6] text-white">
                        <div className="flex items-center mb-1">
                          <span className="text-[8px] uppercase font-black tracking-widest opacity-60 block">{t('biggest_blocker')}</span>
                          <InfoTooltip content="The most significant factor currently limiting your content's reach." />
                        </div>
                        <p className="text-sm font-bold">{result.viralInsights?.biggestBlocker}</p>
                        <FeedbackSection sectionId="biggest-blocker" />
                      </div>
                      <div className="glass-card rounded-2xl p-5 border-l-4 border-green-400 bg-[#3B82F6] text-white">
                        <div className="flex items-center mb-1">
                          <span className="text-[8px] uppercase font-black tracking-widest opacity-60 block">{t('virality_driver')}</span>
                          <InfoTooltip content="The strongest element in your video that is most likely to trigger the algorithm." />
                        </div>
                        <p className="text-sm font-bold">{result.viralInsights?.viralityReason}</p>
                        <FeedbackSection sectionId="virality-driver" />
                      </div>
                    </div>
                  </div>

                  {/* Engagement Timeline Graph */}
                  <div className="glass-card rounded-3xl p-6 md:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                      <div>
                        <div className="flex items-center">
                          <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-40 block">{t('engagement_timeline')}</span>
                          <InfoTooltip content="Predicted viewer interest levels throughout the video duration. High peaks indicate viral moments." />
                        </div>
                        <p className="text-[10px] opacity-40 mt-1">{t('click_points')}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                        <span className="text-[10px] uppercase font-bold opacity-60">{t('predicted_interest')}</span>
                      </div>
                    </div>
                    <div className="h-[300px] md:h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={result.engagementTimeline}
                          onClick={(data) => {
                            if (data && data.activeTooltipIndex !== undefined) {
                              setSelectedTimelinePoint(Number(data.activeTooltipIndex));
                            }
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? "#ffffff05" : "#00000005"} vertical={false} />
                          <XAxis
                            dataKey="time"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: theme === 'dark' ? '#ffffff40' : '#00000040', fontSize: 10 }}
                          />
                          <YAxis
                            hide
                            domain={[0, 100]}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: theme === 'dark' ? '#1a1a1a' : '#ffffff',
                              border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                              borderRadius: '12px',
                              fontSize: '12px',
                              color: theme === 'dark' ? '#ffffff' : '#000000'
                            }}
                            itemStyle={{ color: '#3B82F6' }}
                          />
                          <Area
                            type="monotone"
                            dataKey="score"
                            stroke="#3B82F6"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorScore)"
                            animationDuration={2000}
                            activeDot={{ r: 8, stroke: '#3B82F6', strokeWidth: 2, fill: '#fff' }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Timeline Detail Card */}
                    <AnimatePresence mode="wait">
                      {selectedTimelinePoint !== null && result.engagementTimeline[selectedTimelinePoint] && (
                        <motion.div
                          key={selectedTimelinePoint}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="mt-6 p-6 glass-card rounded-2xl border border-[#3B82F6]/20 bg-[#3B82F6]/5"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] uppercase font-black tracking-widest text-[#3B82F6]">{t('moment_detail')}: {result.engagementTimeline[selectedTimelinePoint].time}</span>
                            <span className="text-xl font-black text-[#3B82F6]">{result.engagementTimeline[selectedTimelinePoint].score}% {t('interest')}</span>
                          </div>
                          <p className="text-sm opacity-80 leading-relaxed">{result.engagementTimeline[selectedTimelinePoint].description}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <FeedbackSection sectionId="engagement-timeline" />
                  </div>

                  {/* Competitor Comparison Section */}
                  {result.competitorComparison && (
                    <div className="glass-card rounded-3xl p-6 md:p-8 border border-border">
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#3B82F6]/10 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-[#3B82F6]" />
                          </div>
                          <div>
                            <h3 className="text-lg font-black uppercase tracking-tighter italic">{t('competitor_comparison')}</h3>
                            <p className="text-[10px] opacity-40 font-bold uppercase tracking-widest">{t('outperform_niche')}</p>
                          </div>
                        </div>
                        <InfoTooltip content="Strategic insights based on the competitor URLs you provided. Use these to differentiate your content and capture more reach." />
                      </div>

                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-green-500">
                            <ThumbsUp className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{t('your_strengths')}</span>
                          </div>
                          <ul className="space-y-2">
                            {result.competitorComparison.strengths.map((s, i) => (
                              <li key={i} className="text-xs opacity-60 flex items-start gap-2">
                                <div className="w-1 h-1 bg-green-500 rounded-full mt-1.5 flex-shrink-0" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-red-500">
                            <ThumbsDown className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{t('your_weaknesses')}</span>
                          </div>
                          <ul className="space-y-2">
                            {result.competitorComparison.weaknesses.map((w, i) => (
                              <li key={i} className="text-xs opacity-60 flex items-start gap-2">
                                <div className="w-1 h-1 bg-red-500 rounded-full mt-1.5 flex-shrink-0" />
                                {w}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-[#3B82F6]">
                            <Sparkles className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{t('opportunities')}</span>
                          </div>
                          <ul className="space-y-2">
                            {result.competitorComparison.opportunities.map((o, i) => (
                              <li key={i} className="text-xs opacity-60 flex items-start gap-2">
                                <div className="w-1 h-1 bg-[#3B82F6] rounded-full mt-1.5 flex-shrink-0" />
                                {o}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-amber-500">
                            <Zap className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{t('actionable_tips')}</span>
                          </div>
                          <ul className="space-y-2">
                            {result.competitorComparison.actionableTips.map((t, i) => (
                              <li key={i} className="text-xs opacity-60 flex items-start gap-2">
                                <div className="w-1 h-1 bg-amber-500 rounded-full mt-1.5 flex-shrink-0" />
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <FeedbackSection sectionId="competitor-comparison" />
                    </div>
                  )}

                  {/* Global Benchmarking Section */}
                  {result.globalBenchmarking && (
                    <div className="glass-card rounded-3xl p-6 md:p-8 border border-border">
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#3B82F6]/10 rounded-xl flex items-center justify-center">
                            <Globe className="w-5 h-5 text-[#3B82F6]" />
                          </div>
                          <div>
                            <h3 className="text-lg font-black uppercase tracking-tighter italic">{t('global_benchmarking')}</h3>
                            <p className="text-[10px] opacity-40 font-bold uppercase tracking-widest">{t('compared_to')} {result.globalBenchmarking.totalUsersAnalyzed.toLocaleString()}+ {t('creators')}</p>
                          </div>
                        </div>
                        <InfoTooltip content="Real-time comparison against our global database of over 200,000 analyzed videos. See where you stand in your niche." />
                      </div>

                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="p-6 bg-foreground/5 rounded-2xl border border-border flex flex-col items-center text-center">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">{t('global_percentile')}</span>
                          <div className="text-4xl font-black text-[#3B82F6] mb-1">{t('top')} {100 - result.globalBenchmarking.percentile}%</div>
                          <p className="text-[10px] opacity-60">{t('outperforming_desc', { percentile: result.globalBenchmarking.percentile })}</p>
                        </div>

                        <div className="p-6 bg-foreground/5 rounded-2xl border border-border flex flex-col items-center text-center">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">{t('niche_average')}</span>
                          <div className="text-4xl font-black text-foreground mb-1">{result.globalBenchmarking.averageScoreInNiche}</div>
                          <p className="text-[10px] opacity-60">{t('niche_average_desc', { score: result.globalBenchmarking.averageScoreInNiche })}</p>
                        </div>

                        <div className="p-6 bg-foreground/5 rounded-2xl border border-border flex flex-col items-center text-center">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">{t('growth_potential')}</span>
                          <div className="text-4xl font-black text-green-500 mb-1">+{result.globalBenchmarking.userGrowthComparison}%</div>
                          <p className="text-[10px] opacity-60">{t('growth_potential_desc')}</p>
                        </div>
                      </div>

                      <div className="mt-8 pt-8 border-t border-border">
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-40 block mb-4">{t('trending_in_niche')}</span>
                        <div className="flex flex-wrap gap-2">
                          {result.globalBenchmarking.topPerformingTrends.map((trend, i) => (
                            <div key={i} className="px-3 py-1 bg-[#3B82F6]/10 text-[#3B82F6] rounded-full text-[10px] font-black uppercase tracking-widest border border-[#3B82F6]/20">
                              {trend}
                            </div>
                          ))}
                        </div>
                      </div>
                      <FeedbackSection sectionId="global-benchmarking" />
                    </div>
                  )}

                  {/* Content Analysis Grid */}
                  <div className="relative group/section">
                    <div className="absolute -top-10 right-0 opacity-0 group-hover/section:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          const text = [
                            `Topic: ${result.videoContentAnalysis.topic}`,
                            `Niche: ${result.videoContentAnalysis.niche}`,
                            `Audience: ${result.videoContentAnalysis.targetAudience}`,
                            `Pacing: ${result.videoContentAnalysis.pacing}`,
                            `Retention: ${result.videoContentAnalysis.retentionPotential}`
                          ].join('\n');
                          copyToClipboard(text, 'content-grid');
                        }}
                        className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                      >
                        {copiedSection === 'content-grid' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                        {copiedSection === 'content-grid' ? t('copied') : t('copy_info')}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                      {[
                        { label: t('topic_niche'), value: result.videoContentAnalysis.topic, sub: result.videoContentAnalysis.niche },
                        { label: t('target_audience'), value: result.videoContentAnalysis.targetAudience },
                        { label: t('pacing'), value: result.videoContentAnalysis.pacing },
                        { label: t('retention'), value: result.videoContentAnalysis.retentionPotential }
                      ].map((item, i) => (
                        <div key={i} className="glass-card rounded-2xl p-5 md:p-6 bg-[#3B82F6] text-white hover:bg-[#2563EB] transition-colors">
                          <div className="flex items-center mb-3 md:mb-4">
                            <span className="text-[10px] uppercase font-bold tracking-widest opacity-60 block">{item.label}</span>
                            <InfoTooltip content={`Analysis of the ${item.label.toLowerCase()} to ensure alignment with viral trends.`} />
                          </div>
                          <p className="font-bold text-base md:text-lg mb-1">{item.value}</p>
                          {item.sub && <p className="text-white/60 text-[10px] md:text-xs uppercase font-bold tracking-wider">{item.sub}</p>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Main Analysis Content */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
                    <div className="lg:col-span-2 space-y-8 md:space-y-12">
                      {/* Hook Improvement */}
                      <section>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                              <Play className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6] fill-current" />
                            </div>
                            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('hook_optimization')}</h3>
                            <InfoTooltip content="Strategic improvements to your video's first 3 seconds to maximize viewer retention." />
                          </div>
                          <button
                            onClick={() => copyToClipboard(result.hookImprovement, 'hook')}
                            className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                          >
                            {copiedSection === 'hook' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            {copiedSection === 'hook' ? t('copied') : t('copy')}
                          </button>
                        </div>
                        <div className="glass-card rounded-3xl p-6 md:p-8 relative overflow-hidden bg-[#3B82F6] text-white">
                          <div className="absolute top-0 right-0 p-3 md:p-4">
                            <span className="bg-white text-[#3B82F6] text-[8px] md:text-[10px] font-black px-2 py-1 rounded uppercase shadow-[0_0_15px_rgba(255,255,255,0.4)]">{t('recommended')}</span>
                          </div>
                          <p className="text-lg md:text-xl font-medium leading-relaxed mb-6 italic">
                            "{result.hookImprovement}"
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {result.videoContentAnalysis.hooks.map((hook, i) => (
                              <span key={i} className="px-3 py-1 bg-white/10 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-white/60 border border-white/20">
                                {hook}
                              </span>
                            ))}
                          </div>
                          <FeedbackSection sectionId="hook-optimization" />
                        </div>
                      </section>

                      {/* Growth Suggestions */}
                      <section>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                              <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                            </div>
                            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('growth_strategy')}</h3>
                            <InfoTooltip content="Actionable steps to optimize your content for platform algorithms and audience growth." />
                          </div>
                          <button
                            onClick={() => {
                              const text = [
                                `Editing: ${result.growthSuggestions.editing}`,
                                `Hook: ${result.growthSuggestions.hookOptimization}`,
                                `Length: ${result.growthSuggestions.idealLength}`,
                                `Timing: ${result.growthSuggestions.bestPostingTime}`,
                                `Platform: ${result.growthSuggestions.platformTweaks}`,
                                `Trends: ${result.trendAlignment}`
                              ].join('\n');
                              copyToClipboard(text, 'growth');
                            }}
                            className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                          >
                            {copiedSection === 'growth' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            {copiedSection === 'growth' ? t('copied') : t('copy_all')}
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {[
                            { label: t('editing'), value: result.growthSuggestions.editing },
                            { label: t('hook'), value: result.growthSuggestions.hookOptimization },
                            { label: t('length'), value: result.growthSuggestions.idealLength },
                            { label: t('timing'), value: result.growthSuggestions.bestPostingTime },
                            { label: t('platform'), value: result.growthSuggestions.platformTweaks },
                            { label: t('trends'), value: result.trendAlignment }
                          ].map((item, i) => (
                            <div key={i} className="p-5 md:p-6 glass-card rounded-2xl bg-[#3B82F6] text-white hover:bg-[#2563EB] transition-colors">
                              <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 mb-2 block">{item.label}</span>
                              <p className="text-xs md:text-sm leading-relaxed opacity-90">{item.value}</p>
                            </div>
                          ))}
                        </div>
                        <FeedbackSection sectionId="growth-strategy" />
                      </section>

                      {/* Thumbnail Suggestions */}
                      <section>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                            <ImageIcon className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                          </div>
                          <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('thumbnail_concepts')}</h3>
                          <InfoTooltip content="Visual strategies designed to maximize Click-Through Rate (CTR) and emotional engagement." />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                          {result.thumbnailSuggestions.map((thumb, i) => (
                            <motion.div
                              key={i}
                              whileHover={{ y: -5, scale: 1.02 }}
                              className="glass-card rounded-3xl overflow-hidden group border border-white/5 hover:border-[#3B82F6]/30 transition-colors"
                            >
                              <div className="aspect-video bg-foreground/5 relative flex items-center justify-center overflow-hidden">
                                {generatedThumbnails[i] ? (
                                  <div className="relative w-full h-full group">
                                    <img
                                      src={generatedThumbnails[i][selectedThumbnailIndex[i] || 0].url}
                                      alt="Generated Thumbnail"
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 p-3 bg-black/60 backdrop-blur-sm flex gap-2 overflow-x-auto scrollbar-hide opacity-0 group-hover:opacity-100 transition-opacity">
                                      {generatedThumbnails[i].map((opt, idx) => (
                                        <button
                                          key={idx}
                                          onClick={() => setSelectedThumbnailIndex(prev => ({ ...prev, [i]: idx }))}
                                          className={cn(
                                            "flex-shrink-0 w-12 h-8 rounded border-2 transition-all overflow-hidden",
                                            selectedThumbnailIndex[i] === idx ? "border-[#3B82F6] scale-110" : "border-white/20 hover:border-white/50"
                                          )}
                                        >
                                          <img src={opt.url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                        </button>
                                      ))}
                                      <button
                                        onClick={() => handleGenerateThumbnail(i, thumb.visualDescription)}
                                        disabled={isGeneratingThumbnail !== null}
                                        className="flex-shrink-0 w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                      >
                                        <RefreshCw className={cn("w-3 h-3", isGeneratingThumbnail === i && "animate-spin")} />
                                      </button>
                                    </div>
                                    <div className="absolute top-2 right-2 px-2 py-1 bg-black/40 backdrop-blur-md rounded text-[8px] font-bold uppercase tracking-widest text-white/80">
                                      {generatedThumbnails[i][selectedThumbnailIndex[i] || 0].style.split(',')[0]}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="p-6 md:p-8 text-center">
                                    <p className="text-[10px] opacity-40 uppercase font-bold tracking-widest mb-4">{t('concept')} {i + 1}</p>
                                    <button
                                      onClick={() => handleGenerateThumbnail(i, thumb.visualDescription)}
                                      disabled={isGeneratingThumbnail !== null}
                                      className="bg-foreground/10 hover:bg-foreground/20 text-foreground text-[9px] md:text-[10px] font-black uppercase px-4 md:px-6 py-2 md:py-3 rounded-xl transition-all flex items-center gap-2 mx-auto"
                                    >
                                      {isGeneratingThumbnail === i ? (
                                        <>
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                          {t('generating')}...
                                        </>
                                      ) : (
                                        <>
                                          <Sparkles className="w-3 h-3" />
                                          {t('generate_visual')}
                                        </>
                                      )}
                                    </button>
                                  </div>
                                )}
                              </div>
                              <div className="p-5 md:p-6">
                                <div className="flex items-center gap-2 mb-3">
                                  <span className="text-[9px] md:text-[10px] font-black bg-[#3B82F6]/20 text-[#3B82F6] px-2 py-0.5 rounded uppercase tracking-wider">
                                    {thumb.emotionalTrigger}
                                  </span>
                                </div>
                                <p className="text-sm font-bold mb-2 opacity-90">{thumb.textOverlay}</p>
                                <p className="text-[11px] md:text-xs opacity-40 leading-relaxed">{thumb.visualDescription}</p>
                              </div>
                              <div className="px-6 pb-6">
                                <FeedbackSection sectionId={`thumbnail-${i}`} />
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </section>

                      {/* Detailed Editing Suggestions */}
                      {result.growthSuggestions.detailedEditingSuggestions && (
                        <section>
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                                <Scissors className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                              </div>
                              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('editing_blueprint')}</h3>
                              <InfoTooltip content="Technical editing suggestions to improve pacing, flow, and visual interest." />
                            </div>
                            <button
                              onClick={() => {
                                const text = [
                                  "JUMP CUTS:", ...result.growthSuggestions.detailedEditingSuggestions!.jumpCuts,
                                  "\nTRANSITIONS:", ...result.growthSuggestions.detailedEditingSuggestions!.transitions,
                                  "\nB-ROLL:", ...result.growthSuggestions.detailedEditingSuggestions!.bRollIdeas,
                                  "\nAUDIO:", ...result.growthSuggestions.detailedEditingSuggestions!.audioCues
                                ].join('\n');
                                copyToClipboard(text, 'editing-blueprint');
                              }}
                              className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                            >
                              {copiedSection === 'editing-blueprint' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                              {copiedSection === 'editing-blueprint' ? t('copied') : t('copy_all')}
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                            <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6 bg-[#3B82F6] text-white">
                              <div className="flex items-center gap-3 mb-2">
                                <Layers className="w-4 h-4 text-white" />
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('jump_cuts')}</span>
                              </div>
                              <ul className="space-y-3">
                                {result.growthSuggestions.detailedEditingSuggestions.jumpCuts.map((item, i) => (
                                  <li key={i} className="flex items-start gap-3 text-xs md:text-sm opacity-90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 flex-shrink-0" />
                                    {item}
                                  </li>
                                ))}
                              </ul>
                              <FeedbackSection sectionId="editing-jumpcuts" />
                            </div>
                            <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6 bg-[#3B82F6] text-white">
                              <div className="flex items-center gap-3 mb-2">
                                <ArrowRight className="w-4 h-4 text-white" />
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('transitions')}</span>
                              </div>
                              <ul className="space-y-3">
                                {result.growthSuggestions.detailedEditingSuggestions.transitions.map((item, i) => (
                                  <li key={i} className="flex items-start gap-3 text-xs md:text-sm opacity-90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 flex-shrink-0" />
                                    {item}
                                  </li>
                                ))}
                              </ul>
                              <FeedbackSection sectionId="editing-transitions" />
                            </div>
                            <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6 bg-[#3B82F6] text-white">
                              <div className="flex items-center gap-3 mb-2">
                                <Video className="w-4 h-4 text-white" />
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('b_roll')}</span>
                              </div>
                              <ul className="space-y-3">
                                {result.growthSuggestions.detailedEditingSuggestions.bRollIdeas.map((item, i) => (
                                  <li key={i} className="flex items-start gap-3 text-xs md:text-sm opacity-90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 flex-shrink-0" />
                                    {item}
                                  </li>
                                ))}
                              </ul>
                              <FeedbackSection sectionId="editing-broll" />
                            </div>
                            <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6 bg-[#3B82F6] text-white">
                              <div className="flex items-center gap-3 mb-2">
                                <Music className="w-4 h-4 text-white" />
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('audio_cues')}</span>
                              </div>
                              <ul className="space-y-3">
                                {result.growthSuggestions.detailedEditingSuggestions.audioCues.map((item, i) => (
                                  <li key={i} className="flex items-start gap-3 text-xs md:text-sm opacity-90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 flex-shrink-0" />
                                    {item}
                                  </li>
                                ))}
                              </ul>
                              <FeedbackSection sectionId="editing-audio" />
                            </div>
                          </div>
                        </section>
                      )}

                      {/* Engagement Metrics Analysis */}
                      {result.engagementMetricsAnalysis && (
                        <section>
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                                <BarChart3 className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                              </div>
                              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('engagement_analysis')}</h3>
                              <InfoTooltip content="Deep dive into how your current metrics compare to viral benchmarks and how to improve them." />
                            </div>
                            <button
                              onClick={() => {
                                const text = [
                                  `Likes: ${result.engagementMetricsAnalysis!.likesAnalysis}`,
                                  `Comments: ${result.engagementMetricsAnalysis!.commentsAnalysis}`,
                                  `Shares: ${result.engagementMetricsAnalysis!.sharesAnalysis}`,
                                  `Watch Time: ${result.engagementMetricsAnalysis!.watchTimeAnalysis}`,
                                  `Strategy: ${result.engagementMetricsAnalysis!.overallEngagementStrategy}`
                                ].join('\n');
                                copyToClipboard(text, 'engagement-analysis');
                              }}
                              className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                            >
                              {copiedSection === 'engagement-analysis' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                              {copiedSection === 'engagement-analysis' ? t('copied') : t('copy_all')}
                            </button>
                          </div>
                          <div className="glass-card rounded-3xl p-6 md:p-8 space-y-8 bg-[#3B82F6] text-white">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                              <div className="space-y-2">
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('likes_resonance')}</span>
                                <p className="text-sm opacity-90 leading-relaxed">{result.engagementMetricsAnalysis.likesAnalysis}</p>
                              </div>
                              <div className="space-y-2">
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('comments_community')}</span>
                                <p className="text-sm opacity-90 leading-relaxed">{result.engagementMetricsAnalysis.commentsAnalysis}</p>
                              </div>
                              <div className="space-y-2">
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('shares_virality')}</span>
                                <p className="text-sm opacity-90 leading-relaxed">{result.engagementMetricsAnalysis.sharesAnalysis}</p>
                              </div>
                              <div className="space-y-2">
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('retention_watch_time')}</span>
                                <p className="text-sm opacity-90 leading-relaxed">{result.engagementMetricsAnalysis.watchTimeAnalysis}</p>
                              </div>
                            </div>
                            <div className="pt-6 border-t border-white/10">
                              <span className="text-[10px] uppercase font-bold tracking-widest opacity-60 mb-3 block">{t('overall_strategy')}</span>
                              <div className="p-4 bg-white/10 rounded-2xl border border-white/20">
                                <p className="text-sm font-medium text-white leading-relaxed">
                                  {result.engagementMetricsAnalysis.overallEngagementStrategy}
                                </p>
                              </div>
                            </div>
                            <FeedbackSection sectionId="engagement-analysis" />
                          </div>
                        </section>
                      )}

                      {/* Title Suggestions */}
                      <section>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                              <TypeIcon className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                            </div>
                            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('viral_titles')}</h3>
                            <InfoTooltip content="High-impact headlines designed to stop the scroll and spark curiosity." />
                          </div>
                          <button
                            onClick={() => copyToClipboard(result.viralTitleSuggestions.join('\n'), 'titles')}
                            className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                          >
                            {copiedSection === 'titles' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            {copiedSection === 'titles' ? t('copied_all') : t('copy_all')}
                          </button>
                        </div>
                        <div className="space-y-3">
                          {result.viralTitleSuggestions.map((title, i) => (
                            <div
                              key={i}
                              onClick={() => copyToClipboard(title, `title-${i}`)}
                              className="group p-4 md:p-5 glass-card rounded-2xl flex items-center justify-between bg-[#3B82F6] text-white hover:bg-[#2563EB] transition-all cursor-pointer"
                            >
                              <p className="font-bold text-base md:text-lg">{title}</p>
                              <div className="flex items-center gap-2">
                                {copiedSection === `title-${i}` ? (
                                  <span className="text-[8px] font-black text-green-300 uppercase tracking-widest">{t('copied')}</span>
                                ) : (
                                  <Copy className="w-4 h-4 md:w-5 md:h-5 opacity-40 group-hover:text-white transition-colors" />
                                )}
                                <ChevronRight className="w-4 h-4 md:w-5 md:h-5 opacity-40 group-hover:text-white transition-colors" />
                              </div>
                            </div>
                          ))}
                        </div>
                        <FeedbackSection sectionId="viral-titles" />
                      </section>
                    </div>

                    <div className="space-y-8 md:space-y-12">
                      {/* Hashtags */}
                      <section>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                              <Hash className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                            </div>
                            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('hashtags')}</h3>
                            <InfoTooltip content="A curated mix of viral, niche, and SEO-optimized tags to help the algorithm categorize your content." />
                          </div>
                          <button
                            onClick={() => {
                              const allTags = [
                                ...result.hashtags.viral,
                                ...result.hashtags.niche,
                                ...result.hashtags.trending,
                                ...result.hashtags.seo
                              ].map(t => t.startsWith('#') ? t : `#${t}`).join(' ');
                              copyToClipboard(allTags, 'hashtags-all');
                            }}
                            className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                          >
                            {copiedSection === 'hashtags-all' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            {copiedSection === 'hashtags-all' ? t('copied_all') : t('copy_all')}
                          </button>
                        </div>
                        <div className="space-y-6">
                          {[
                            { label: t('viral'), tags: result.hashtags.viral, id: 'viral' },
                            { label: t('niche'), tags: result.hashtags.niche, id: 'niche' },
                            { label: t('trending'), tags: result.hashtags.trending, id: 'trending' },
                            { label: t('seo'), tags: result.hashtags.seo, id: 'seo' }
                          ].map((group, i) => (
                            <div key={i}>
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-40">{group.label}</span>
                                <button
                                  onClick={() => copyToClipboard(group.tags.map(t => t.startsWith('#') ? t : `#${t}`).join(' '), `hashtags-${group.id}`)}
                                  className="text-[8px] font-black uppercase tracking-widest opacity-20 hover:opacity-100 transition-opacity flex items-center gap-1"
                                >
                                  {copiedSection === `hashtags-${group.id}` ? <Check className="w-2 h-2 text-green-500" /> : <Copy className="w-2 h-2" />}
                                  {copiedSection === `hashtags-${group.id}` ? t('copied') : t('copy_group')}
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {group.tags.map((tag, j) => (
                                  <span
                                    key={j}
                                    onClick={() => copyToClipboard(tag.startsWith('#') ? tag : `#${tag}`, `tag-${group.id}-${j}`)}
                                    className={cn(
                                      "px-3 py-1 bg-[#3B82F6] text-white text-[9px] md:text-[10px] font-black rounded-md border border-white/20 hover:bg-[#2563EB] transition-colors cursor-pointer",
                                      copiedSection === `tag-${group.id}-${j}` && "bg-green-500 text-white border-green-400"
                                    )}
                                  >
                                    {tag.startsWith('#') ? tag : `#${tag}`}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                        <FeedbackSection sectionId="hashtags" />
                      </section>

                      {/* Thumbnail Ideas */}
                      <section>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-[#3B82F6]/10 rounded-full flex items-center justify-center">
                              <ImageIcon className="w-4 h-4 md:w-5 md:h-5 text-[#3B82F6]" />
                            </div>
                            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{t('thumbnails')}</h3>
                            <InfoTooltip content="Visual concepts for high-CTR thumbnails that align with your content's emotional triggers." />
                          </div>
                          <button
                            onClick={() => {
                              const text = result.thumbnailSuggestions.map((t, i) =>
                                `Concept ${i + 1}:\nDescription: ${t.visualDescription}\nOverlay: ${t.textOverlay}\nTrigger: ${t.emotionalTrigger}`
                              ).join('\n\n');
                              copyToClipboard(text, 'thumbnails');
                            }}
                            className="p-2 rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                          >
                            {copiedSection === 'thumbnails' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            {copiedSection === 'thumbnails' ? t('copied') : t('copy_all')}
                          </button>
                        </div>
                        <div className="space-y-4">
                          {result.thumbnailSuggestions.map((thumb, i) => (
                            <motion.div
                              key={i}
                              whileHover={{ x: 5, backgroundColor: "#2563EB" }}
                              className="p-5 md:p-6 glass-card rounded-2xl space-y-4 border border-white/10 bg-[#3B82F6] text-white hover:border-white/20 transition-colors"
                            >
                              <div className="flex justify-between items-start">
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{t('concept')} {i + 1}</span>
                                <span className="bg-white/20 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest border border-white/30">{thumb.emotionalTrigger}</span>
                              </div>
                              <p className="text-xs md:text-sm font-medium leading-relaxed opacity-90">{thumb.visualDescription}</p>
                              <div className="p-3 bg-white/10 rounded-lg border border-white/20">
                                <span className="text-[9px] uppercase font-bold tracking-widest opacity-40 block mb-1">{t('text_overlay')}</span>
                                <p className="text-white font-black uppercase italic tracking-tight text-lg md:text-xl drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{thumb.textOverlay}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic">{t('history')}</h2>
                <p className="opacity-40 text-xs md:text-sm font-bold uppercase tracking-widest mt-2">{t('past_predictions')}</p>
              </div>
              <button
                onClick={() => setActiveTab('analyze')}
                className="flex items-center gap-2 px-6 py-3 bg-[#3B82F6] text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-[#2563EB] transition-all shadow-lg shadow-blue-500/20"
              >
                <Plus className="w-3 h-3" />
                {t('new_analysis')}
              </button>
            </div>

            {!user ? (
              <div className="glass-card rounded-3xl p-12 text-center space-y-6 border border-border max-w-md mx-auto">
                <div className="w-16 h-16 bg-foreground/5 rounded-full flex items-center justify-center mx-auto">
                  <User className="w-8 h-8 opacity-20" />
                </div>
                <div className="max-w-sm mx-auto">
                  <h3 className="text-lg font-black uppercase tracking-tight italic mb-2">
                    {authMode === 'signup' ? t('create_account') : t('sign_in')}
                  </h3>
                  <p className="text-xs opacity-40 leading-relaxed mb-6">
                    {authMode === 'signup' ? t('create_account_desc') : t('sign_in_desc')}
                  </p>

                  {/* Email/Password Form */}
                  <div className="space-y-4 mb-6">
                    <input
                      type="email"
                      placeholder={t('email')}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-border rounded-xl text-sm focus:outline-none focus:border-[#3B82F6] transition-colors"
                    />
                    <input
                      type="password"
                      placeholder={t('password')}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-border rounded-xl text-sm focus:outline-none focus:border-[#3B82F6] transition-colors"
                    />
                    <button
                      onClick={handleEmailAuth}
                      disabled={isAuthenticating}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#3B82F6] text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-[#2563EB] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isAuthenticating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <LogIn className="w-4 h-4" />
                      )}
                      {authMode === 'signup' ? t('sign_up') : t('sign_in')}
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex-1 h-px bg-border"></div>
                    <span className="text-xs opacity-40 font-bold uppercase tracking-widest">or</span>
                    <div className="flex-1 h-px bg-border"></div>
                  </div>

                  {/* Google Sign In */}
                  <button
                    onClick={handleLogin}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white/10 border border-border text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-white/20 transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    {t('sign_in_google')}
                  </button>

                  {/* Toggle between sign in and sign up */}
                  <div className="mt-6 text-center">
                    <button
                      onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                      className="text-xs opacity-60 hover:opacity-100 transition-opacity"
                    >
                      {authMode === 'signin'
                        ? t('need_account')
                        : t('have_account')
                      }
                    </button>
                  </div>
                </div>
              </div>
            ) : isHistoryLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-8 h-8 text-[#3B82F6] animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">{t('loading_history')}...</p>
              </div>
            ) : history.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center space-y-6 border border-border">
                <div className="w-16 h-16 bg-foreground/5 rounded-full flex items-center justify-center mx-auto">
                  <History className="w-8 h-8 opacity-20" />
                </div>
                <div className="max-w-sm mx-auto">
                  <h3 className="text-lg font-black uppercase tracking-tight italic mb-2">{t('no_history')}</h3>
                  <p className="text-xs opacity-40 leading-relaxed mb-6">{t('no_history_desc')}</p>
                  <button
                    onClick={() => setActiveTab('analyze')}
                    className="flex items-center gap-2 px-8 py-3 bg-[#3B82F6] text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-[#2563EB] transition-all mx-auto shadow-xl shadow-blue-500/20"
                  >
                    <Zap className="w-4 h-4" />
                    {t('start_analyzing')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-4">
                {history.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    className="glass-card rounded-2xl p-6 border border-border hover:border-[#3B82F6]/30 transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#3B82F6]/10 rounded-xl flex items-center justify-center text-[#3B82F6] font-black text-xl italic">
                        {item.result.viralityScore.overall}
                      </div>
                      <div>
                        <h4 className="font-black uppercase tracking-tight italic text-lg">{item.videoTopic}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">
                            {new Date(item.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          {item.competitorUrls && item.competitorUrls.length > 0 && (
                            <div className="flex items-center gap-1 px-2 py-0.5 bg-[#3B82F6]/10 rounded-full">
                              <TrendingUp className="w-2 h-2 text-[#3B82F6]" />
                              <span className="text-[8px] font-black text-[#3B82F6] uppercase tracking-widest">
                                {item.competitorUrls.length} {t('competitors')}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleShareHistory(item)}
                        className="p-2 hover:bg-[#3B82F6]/10 text-[#3B82F6]/40 hover:text-[#3B82F6] rounded-full transition-all border border-transparent hover:border-[#3B82F6]/20"
                        title={t('share')}
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setResult(item.result);
                          setCompetitorUrls(item.competitorUrls || []);
                          if (item.selectedThumbnails) {
                            const thumbs: Record<number, { url: string, style: string }[]> = {};
                            const indices: Record<number, number> = {};
                            Object.entries(item.selectedThumbnails).forEach(([index, url]) => {
                              thumbs[parseInt(index)] = [{ url, style: 'Saved Thumbnail' }];
                              indices[parseInt(index)] = 0;
                            });
                            setGeneratedThumbnails(thumbs);
                            setSelectedThumbnailIndex(indices);
                          } else {
                            setGeneratedThumbnails({});
                            setSelectedThumbnailIndex({});
                          }
                          setActiveTab('analyze');
                        }}
                        className="flex-1 sm:flex-none px-6 py-2 bg-foreground/5 hover:bg-foreground/10 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border border-border flex items-center justify-center gap-2"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {t('view_result')}
                      </button>
                      <button
                        onClick={() => handleDeleteHistory(item.id)}
                        className="p-2 hover:bg-red-500/10 text-red-500/40 hover:text-red-500 rounded-full transition-all border border-transparent hover:border-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border p-12 mt-20 relative z-10 bg-background/40 backdrop-blur-xl transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-foreground/10 rounded-sm flex items-center justify-center">
              <Zap className="text-foreground w-4 h-4 fill-current" />
            </div>
            <span className="text-sm font-bold tracking-tighter uppercase italic">ONE CLICK</span>
          </div>
          <p className="text-[10px] uppercase tracking-widest font-semibold opacity-30">
            © 2026 ONE CLICK | {t('viral_vision_ai')}. {t('all_rights_reserved')}. {t('powered_by_gemini')}.
          </p>
          <div className="flex gap-6 text-[10px] uppercase tracking-widest font-semibold opacity-50">
            <a href="#" className="hover:text-foreground transition-colors">{t('twitter')}</a>
            <a href="#" className="hover:text-foreground transition-colors">{t('discord')}</a>
            <a href="#" className="hover:text-foreground transition-colors">{t('privacy')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
