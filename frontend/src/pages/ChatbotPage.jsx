import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { authFetch } from "../services/authFetch";
import {
  FaPaperPlane,
  FaUpload,
  FaTimes,
  FaSpinner,
  FaChevronDown,
  FaBrain,
  FaPlus,
  FaEdit,
  FaTrash,
  FaBars,
  FaHistory,
  FaChevronLeft,
  FaChevronRight,
  FaEllipsisV,
  FaShareAlt,
  FaRobot,
  FaMagic,
} from "react-icons/fa";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check } from "lucide-react";
import { LuPanelLeftClose, LuPanelLeftOpen } from "react-icons/lu";
import { toast } from "react-hot-toast";

function ChatbotPage() {
  const navigate = useNavigate();
  const { sessionId: urlSessionId } = useParams();

  const primaryColor = "#5bf0a5";
  const bgColor = "#000";
  const cardBg = "#111";
  const borderColor = "#222";
  const textPrimary = "#fff";
  const mutedTextColor = "#888";
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const BASE_URL = API_BASE.replace('/api', '');

  /* ------------------ STATE ------------------ */
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Describe your ad idea or upload an image. I'll generate ads for you.",
      isUser: false,
      type: "text",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedImagePreview, setUploadedImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState([]);

  const [selectedModel, setSelectedModel] = useState({ id: "default", name: "AdGenie" });
  const [availableModels, setAvailableModels] = useState([{ id: "default", name: "AdGenie" }]);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sessionId, setSessionId] = useState(urlSessionId || localStorage.getItem('adgenie_sessionId') || null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sessions, setSessions] = useState([]);
  const [currentSessionTitle, setCurrentSessionTitle] = useState("New Chat");
  const [userData, setUserData] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : { name: "User" };
  });
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeleteModelModal, setShowDeleteModelModal] = useState(false);
  const [modelToDelete, setModelToDelete] = useState(null);
  const [showDeleteMsgModal, setShowDeleteMsgModal] = useState(false);
  const [showReEditModal, setShowReEditModal] = useState(false);
  const [msgIdToDelete, setMsgIdToDelete] = useState(null);
  const [textToReEdit, setTextToReEdit] = useState("");
  const [showShareModal, setShowShareModal] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [shareLink, setShareLink] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // --- AD BUILDER STATE ---
  const [activeTab, setActiveTab] = useState("chat"); // "chat" or "adBuilder"
  const [adScene, setAdScene] = useState("modern university campus exterior with students, buildings, and green spaces");
  const [adStyle, setAdStyle] = useState("professional poster, clean modern layout, vibrant colors, high fidelity");
  const [adHeadline, setAdHeadline] = useState("Open House 2025");
  const [adSubheadline, setAdSubheadline] = useState("Discover Your Future at Namal University");
  const [adBodyLines, setAdBodyLines] = useState(["Date: 23rd May 2025", "Time: 9 AM – 4 PM", "Venue: Main Campus, Mianwali"]);
  const [adCTA, setAdCTA] = useState("Register at namal.edu.pk");
  const [adFooter, setAdFooter] = useState("Namal University | Excellence in Education");
  const [adColors, setAdColors] = useState("navy blue, gold, white");
  const [adAspect, setAdAspect] = useState("portrait");
  const [adLayout, setAdLayout] = useState("bold headline top-center, campus image right half");
  const [adSteps, setAdSteps] = useState(30);
  const [adSeed, setAdSeed] = useState("");
  const [bodyInput, setBodyInput] = useState("");

  /* ------------------ REFS ------------------ */
  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  /* ------------------ HELPERS ------------------ */
  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const MarkdownComponents = {
    p: ({ children }) => <div className="markdown-paragraph">{children}</div>,
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      const codeValue = String(children).replace(/\n$/, "");
      const language = match ? match[1] : "text";

      return !inline ? (
        <div className="relative group my-4 rounded-lg overflow-hidden border border-white/10 bg-[#0d0d0d]">
          <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
            <span className="text-xs font-mono text-white/50">{language}</span>
            <button
              onClick={() => copyToClipboard(codeValue, node.position.start.offset)}
              className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
            >
              {copiedId === node.position.start.offset ? (
                <>
                  <Check size={12} className="text-green-400" />
                  <span className="text-green-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <SyntaxHighlighter
            style={vscDarkPlus}
            language={language}
            PreTag="div"
            customStyle={{
              margin: 0,
              padding: "1rem",
              fontSize: "0.875rem",
              backgroundColor: "transparent",
            }}
            {...props}
          >
            {codeValue}
          </SyntaxHighlighter>
        </div>
      ) : (
        <code className="bg-white/10 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
          {children}
        </code>
      );
    },
  };
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchSessions = async () => {
    try {
        const response = await authFetch(`http://localhost:5000/api/chatbot/sessions?sessionId=${sessionId}`);
        if (response.status === 401) {
            handleAuthError();
            return;
        }
        const data = await response.json();
        if (data.success) {
            setSessions(data.sessions);
        }
    } catch (error) {
        console.error("Failed to fetch sessions", error);
    }
  };

  const handleAuthError = () => {
    toast.error("Your session has expired. Please login again.");
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const deleteSession = async (sid) => {
    try {
        const response = await authFetch(`http://localhost:5000/api/chatbot/session/${sid}`, {
            method: 'DELETE',
        });
        const data = await response.json();
        
        if (data.success) {
            toast.success("Session deleted");
            if (sid === sessionId) {
                startNewChat();
            }
            fetchSessions();
        } else {
            toast.error(data.message || "Failed to delete session");
        }
    } catch (error) {
        console.error("Failed to delete session", error);
    }
    setShowDeleteModal(false);
    setActiveSessionId(null);
  };

  const toggleShare = async (sid, currentPublic) => {
    try {
        const response = await authFetch(`http://localhost:5000/api/chatbot/session/${sid}/share`, {
            method: 'PATCH',
        });
        const data = await response.json();
        
        if (data.success) {
            setIsPublic(data.isPublic);
            const link = `${window.location.origin}/share/${sid}`;
            setShareLink(link);
            fetchSessions();
        }
    } catch (error) {
        console.error("Failed to toggle share", error);
    }
  };

  const handleShareClick = (session, e) => {
    e.stopPropagation();
    setActiveSessionId(session.sessionId);
    setIsPublic(session.isPublic);
    setShareLink(`${window.location.origin}/share/${session.sessionId}`);
    setShowShareModal(true);
  };

  const handleDeleteClick = (sid, e) => {
    e.stopPropagation();
    setActiveSessionId(sid);
    setShowDeleteModal(true);
  };

  const loadSession = async (sid) => {
    if (sid === sessionId) return;
    setSessionId(sid);
    localStorage.setItem('adgenie_sessionId', sid);
    navigate(`/chat/${sid}`, { replace: true });
    setIsLoading(true);
  };

  const startNewChat = () => {
    const newSid = `session_${Date.now()}`;
    setSessionId(newSid);
    localStorage.setItem('adgenie_sessionId', newSid);
    navigate(`/chat/${newSid}`, { replace: true });
    setMessages([{
        id: Date.now(),
        text: "Describe your ad idea or upload an image. I'll generate ads for you.",
        isUser: false,
        type: "text",
    }]);
    setCurrentSessionTitle("New Chat");
  };

  useEffect(() => {
    fetchSessions();
  }, [sessionId]);

  // Sync sessionId when URL param changes (direct navigation)
  useEffect(() => {
    if (urlSessionId && urlSessionId !== sessionId) {
      setSessionId(urlSessionId);
      localStorage.setItem('adgenie_sessionId', urlSessionId);
    }
  }, [urlSessionId]);

  useEffect(() => {
    const fetchHistory = async () => {
        if (!sessionId) return;
        setIsLoading(true);
        try {
            let url = `http://localhost:5000/api/chatbot/history?sessionId=${sessionId}`;
            const response = await authFetch(url);

            if (response.status === 401) {
                handleAuthError();
                return;
            }

            const data = await response.json();

            if (data.success && data.messages) {
                if (data.title) setCurrentSessionTitle(data.title);

                // Map DB messages to UI format
                const formattedMessages = data.messages.map((msg) => {
                    const msgId = msg._id || Math.random().toString(36).substr(2, 9);
                    if (msg.role === 'user') {
                        return { id: msgId, isUser: true, type: msg.imageUrl ? 'image_text' : 'text', text: msg.content, imageUrl: msg.imageUrl ? `http://localhost:5000${msg.imageUrl}` : null };
                    } else {
                        if (msg.type === 'text') {
                            return { id: msgId, isUser: false, type: 'text', text: msg.content };
                        } else if (msg.type === 'image') {
                           return {
                               id: msgId,
                               isUser: false,
                               type: 'ads_generated',
                               text: msg.content,
                               generatedAds: [
                                   {
                                       id: `${msgId}-img`,
                                       url: `http://localhost:5000${msg.imageUrl}`,
                                       prompt: msg.content,
                                       platform: 'AdGenie',
                                       likes: 0,
                                       engagement: "0% CTR",
                                       isGeneratedAd: true
                                   }
                               ]
                           };
                        }
                        return null;
                    }
                }).filter(Boolean);
                
                if (formattedMessages.length > 0) {
                   setMessages(formattedMessages);
                } else {
                   setMessages([{
                       id: Date.now(),
                       text: "Describe your ad idea or upload an image. I'll generate ads for you.",
                       isUser: false,
                       type: "text",
                   }]);
                }
            }
        } catch (error) {
            console.error("Failed to fetch history", error);
        } finally {
            setIsLoading(false);
        }
    };

    fetchHistory();
  }, [sessionId]);

  useEffect(() => {
    const fetchModels = async () => {
      try {
      const response = await authFetch("http://localhost:5000/api/models");

        if (response.status === 401) {
            handleAuthError();
            return;
        }

        const data = await response.json();
        if (data.success) {
          setAvailableModels([
            { id: "default", name: "AdGenie" }, 
            { id: "glm-image", name: "GLM-Image", provider: "glm" },
            ...data.models
          ]);
        }
      } catch (error) {
        console.error("Failed to fetch models", error);
      }
    };

    fetchModels();
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowModelDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  }, [inputText]);
  
  useEffect(() => {
    // Clear uploaded image if switching to a model that doesn't support I2I
    if (uploadedImagePreview && !(selectedModel.id === 'glm-image' || selectedModel.provider === 'glm')) {
        setUploadedImage(null);
        setUploadedImagePreview(null);
    }
  }, [selectedModel]);

  /* ------------------ DELETE MODEL ------------------ */
  const handleDeleteModel = async (modelId, e) => {
    e.stopPropagation();
    if (modelId === "default" || modelId === "glm-image") return; 
    
    setModelToDelete(modelId);
    setShowDeleteModelModal(true);
  };

  const confirmDeleteModel = async () => {
    if (!modelToDelete) return;
    const modelId = modelToDelete;
    
    try {
        const response = await authFetch(`http://localhost:5000/api/models/${modelId}`, {
            method: 'DELETE',
        });
        const data = await response.json();
        
        if (data.success) {
            setAvailableModels(prev => prev.filter(model => model.id !== modelId));
            if (selectedModel.id === modelId) {
                setSelectedModel({ id: "default", name: "AdGenie" });
            }
            toast.success("Model deleted successfully");
        } else {
            toast.error(data.message || "Failed to delete model");
        }
    } catch (error) {
        console.error("Failed to delete model", error);
        toast.error("An error occurred while deleting the model.");
    } finally {
        setShowDeleteModelModal(false);
        setModelToDelete(null);
    }
  };

  /* ------------------ COPY MESSAGE ------------------ */
  const handleCopyMessage = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  /* ------------------ DELETE MESSAGE ------------------ */
  const handleDeleteMessage = (messageId) => {
    setMsgIdToDelete(messageId);
    setShowDeleteMsgModal(true);
  };


  /* ------------------ RE-EDIT MESSAGE ------------------ */
  const handleReEditMessage = (messageId, text, isUserMsg) => {
    setMsgIdToDelete(messageId);
    
    // If it's an assistant message, we need to find the user prompt text before it
    if (!isUserMsg) {
        const msgIndex = messages.findIndex(m => m.id === messageId);
        if (msgIndex > 0 && messages[msgIndex - 1].isUser) {
            setTextToReEdit(messages[msgIndex - 1].text);
        } else {
            setTextToReEdit(text); // Fallback
        }
    } else {
        setTextToReEdit(text);
    }
    
    setShowReEditModal(true);
  };

  const confirmReEditMessage = async () => {
    if (!msgIdToDelete) return;
    const messageId = msgIdToDelete;
    const text = textToReEdit;

    // Delete the message pair first
    await confirmDeleteMessageInternal(messageId);
    
    // Put text back into input
    setInputText(text);
    // Switch to chat tab if in ad builder
    setActiveTab("chat");
    // Focus textarea
    setTimeout(() => {
        if (textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 100);

    setShowReEditModal(false);
    setMsgIdToDelete(null);
    setTextToReEdit("");
  };

  const confirmDeleteMessageInternal = async (messageId) => {
    try {
        const response = await authFetch(`http://localhost:5000/api/chatbot/session/${sessionId}/message/${messageId}`, {
            method: 'DELETE',
        });
        const data = await response.json();
        
        if (data.success) {
            setMessages(prev => prev.filter(m => !data.deletedIds.includes(m.id.toString()) && !data.deletedIds.includes(m.id)));
        } else {
            setMessages(prev => {
                const index = prev.findIndex(m => m.id === messageId);
                if (index === -1) return prev;
                let toDelete = [messageId];
                if (prev[index].isUser && prev[index+1] && !prev[index+1].isUser) {
                    toDelete.push(prev[index+1].id);
                }
                return prev.filter(m => !toDelete.includes(m.id));
            });
        }
    } catch (error) {
        console.error("Failed to delete message", error);
        setMessages(prev => {
            const index = prev.findIndex(m => m.id === messageId);
            if (index === -1) return prev;
            let toDelete = [messageId];
            if (prev[index].isUser && prev[index+1] && !prev[index+1].isUser) {
                toDelete.push(prev[index+1].id);
            }
            return prev.filter(m => !toDelete.includes(m.id));
        });
    }
  };

  const confirmDeleteMessage = async () => {
    if (!msgIdToDelete) return;
    await confirmDeleteMessageInternal(msgIdToDelete);
    setShowDeleteMsgModal(false);
    setMsgIdToDelete(null);
  };

  /* ------------------ IMAGE UPLOAD ------------------ */
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedImage(file);
      setUploadedImagePreview(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  /* ------------------ SEND MESSAGE ------------------ */
  const handleSendMessage = async () => {
    if (activeTab === "chat" && !inputText.trim() && !uploadedImagePreview) return;
    if (activeTab === "adBuilder" && !adHeadline.trim()) {
        toast.error("Please enter a headline for the ad.");
        return;
    }

    const isAdBuilder = activeTab === "adBuilder";
    let currentPrompt = inputText;

    if (isAdBuilder) {
        currentPrompt = `🎨 **Professional Ad Build Request**\n\n` +
            `**Headline:** ${adHeadline}\n` +
            (adSubheadline ? `**Subheadline:** ${adSubheadline}\n` : '') +
            `**Scene:** ${adScene}\n` +
            `**Style:** ${adStyle}\n` +
            `**Platform/Aspect:** ${adAspect}\n` +
            `**Call to Action:** ${adCTA || 'N/A'}`;
        
        setActiveTab("chat"); // Navigate back to chat to see the progress
    }
    
    const userMessage = {
      id: Date.now(),
      isUser: true,
      type: uploadedImagePreview ? "image_text" : "text",
      text: currentPrompt,
      imageUrl: uploadedImagePreview || null,
    };

    const imageToSend = uploadedImagePreview; // Capture before clearing

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    if (!isAdBuilder) setInputText("");
    setUploadedImage(null);
    setUploadedImagePreview(null);

    // Prepare adData if in ad builder mode
    let adData = null;
    if (isAdBuilder) {
        adData = {
            scene: adScene,
            style: adStyle,
            aspect: adAspect,
            headline: adHeadline,
            subheadline: adSubheadline || null,
            body_lines: [...adBodyLines],
            cta: adCTA || null,
            footer: adFooter || null,
            color_palette: adColors || null,
            layout_hint: adLayout || null,
            num_inference_steps: parseInt(adSteps),
            guidance_scale: 1.5,
            seed: adSeed ? parseInt(adSeed) : undefined
        };
    }

    try {
        const response = await authFetch("http://localhost:5000/api/chatbot/chat", {
            method: "POST",
            body: JSON.stringify({ 
                message: currentPrompt,
                sessionId: sessionId,
                modelId: selectedModel.id,
                adData: adData,
                image: imageToSend
            })
        });

        if (!response.ok) throw new Error("Failed to communicate with assistant");

        // Create a placeholder for the bot message
        const botMsgId = Date.now() + 1;
        const botMsg = { id: botMsgId, text: "", isUser: false, type: 'text' };
        setMessages((prev) => [...prev, botMsg]);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop(); // Keep partial line in buffer

            for (const line of lines) {
                if (!line.trim()) continue;
                try {
                    const chunk = JSON.parse(line);
                    
                    if (chunk.type === 'text_chunk') {
                        setMessages((prev) => prev.map(m => 
                            m.id === botMsgId ? { ...m, text: m.text + chunk.content } : m
                        ));
                    } else if (chunk.type === 'final_result') {
                        setMessages((prev) => prev.map(m => 
                            m.id === botMsgId ? { 
                                ...m, 
                                text: chunk.text,
                                type: chunk.resultType === 'image' ? 'ads_generated' : 'text',
                                isGeneratedAd: chunk.resultType === 'image' && !!chunk.generatedImage,
                                generatedAds: (chunk.resultType === 'image' && chunk.generatedImage) ? [
                                    {
                                        id: chunk.generatedImage._id || Date.now(),
                                        url: `http://localhost:5000${chunk.generatedImage.imageUrl}`,
                                        prompt: chunk.generatedImage.prompt,
                                        platform: 'AdGenie',
                                        likes: 0,
                                        engagement: "0% CTR",
                                        isGeneratedAd: true
                                    }
                                ] : null
                            } : m
                        ));
                    }
                } catch (e) {
                    console.error("Error parsing stream chunk:", e);
                }
            }
        }

        // Refresh sessions list to get updated titles
        fetchSessions();
        // Update URL to reflect the active session
        if (sessionId) navigate(`/chat/${sessionId}`, { replace: true });

    } catch (error) {
        console.error("Chat error:", error);
        setMessages((prev) => [
            ...prev,
            {
                id: Date.now() + 2,
                text: "Sorry, I encountered an error talking to the assistant. Please ensure the backend is running.",
                isUser: false,
                type: 'text'
            },
        ]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEditImage = (imageData) => {
    navigate("/editor", {
      state: {
        image: imageData.url || imageData.imageUrl,
        prompt: imageData.text || imageData.prompt || "",
        metadata: {
          platform: imageData.platform,
          likes: imageData.likes,
          engagement: imageData.engagement,
          isGeneratedAd: imageData.isGeneratedAd,
        },
      },
    });
  };

  const handleMagicEdit = (imageData) => {
    navigate("/magic-edit", {
      state: {
        image: imageData.url || imageData.imageUrl,
        prompt: imageData.text || imageData.prompt || "",
      },
    });
  };

  const canSend = inputText.trim() || uploadedImagePreview;

  return (
    <div style={{ height: "calc(100vh - 115px)", backgroundColor: bgColor, color: textPrimary }} className="flex overflow-hidden">
      {/* Sidebar Overlay (Mobile) */}
      {isMobile && isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${!isSidebarOpen ? 'collapsed' : ''}`} style={{ height: "100%" }}>
        <div className="p-4 flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 font-bold text-lg">
              <FaBrain style={{ color: primaryColor }} />
              <span>AdGenie 3.1</span>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(false)} 
              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              title="Close sidebar"
            >
              <LuPanelLeftClose size={20} />
            </button>
          </div>

          <button 
            onClick={startNewChat}
            className="flex items-center justify-center w-full px-4 py-3 rounded-xl border border-dashed hover:bg-white/5 transition-all text-sm mb-6"
            style={{ borderColor: primaryColor + "40", color: primaryColor }}
            title="New Chat"
          >
            <FaPlus size={14} />
          </button>

          <div className="flex-1 overflow-y-auto messages-scroll-area -mx-2 px-2">
            <h3 className="text-[10px] uppercase tracking-widest text-white/30 font-semibold mb-3 px-2">History</h3>
            <div className="space-y-1">
              {sessions.length === 0 ? (
                <div className="px-2 text-xs text-white/20 italic">No history yet</div>
              ) : (
                sessions.map((s) => (
                  <div 
                    key={s.sessionId}
                    onClick={() => loadSession(s.sessionId)}
                    className={`session-item px-3 py-2.5 rounded-lg text-xs truncate flex items-center gap-2 group relative ${s.sessionId === sessionId ? 'active' : ''}`}
                  >
                    <FaHistory size={10} className={s.sessionId === sessionId ? 'text-[#5bf0a5]' : 'text-white/30'} />
                    <span className="truncate flex-1">{s.title || "Untitled Chat"}</span>
                    
                    <div className="flex items-center gap-1 opacity-100 group-hover:opacity-100 transition-opacity">
                      <button 
                         onClick={(e) => handleShareClick(s, e)}
                         className="p-1.5 hover:bg-white/10 rounded-md transition-all text-white/40 hover:text-[#5bf0a5]"
                         title="Share"
                      >
                         <FaShareAlt size={10} />
                      </button>
                      <button 
                         onClick={(e) => handleDeleteClick(s.sessionId, e)}
                         className="p-1.5 hover:bg-white/10 rounded-md transition-all text-white/40 hover:text-red-400"
                         title="Delete"
                      >
                         <FaTrash size={10} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-auto pt-4 border-t" style={{ borderColor: "#222" }}>
            <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5bf0a5] to-[#2ecc71] flex items-center justify-center text-black font-bold text-xs">
                {userData.name ? userData.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium truncate">{userData.name || "User"}</div>
                <div className="text-[10px] text-white/30 truncate">Elite Member</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header/Top Bar */}
        <header className="h-14 border-b flex items-center justify-between px-4" style={{ borderColor: "#111" }}>
          <div className="flex items-center gap-3">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                title="Open sidebar"
              >
                <LuPanelLeftOpen size={20} />
              </button>
            )}
            <div className="flex flex-col">
              <span className="text-xs font-semibold truncate max-w-[150px] sm:max-w-xs">{currentSessionTitle}</span>
              <span className="text-[10px] text-white/30">AdGenie 3.1</span>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-[#111] rounded-lg p-1 border border-[#222]">
            <button 
              onClick={() => setActiveTab("chat")}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === "chat" ? 'bg-[#5bf0a5] text-black shadow-lg shadow-[#5bf0a5]/20' : 'text-white/50 hover:text-white'}`}
            >
              Chat
            </button>
            <button 
              onClick={() => {
                  setActiveTab("adBuilder");
                  setSelectedModel({ id: "glm-image", name: "GLM-Image", provider: "glm" });
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === "adBuilder" ? 'bg-[#5bf0a5] text-black shadow-lg shadow-[#5bf0a5]/20' : 'text-white/50 hover:text-white'}`}
            >
              Ad Builder
            </button>
          </div>
        </header>
      {/* Add custom scrollbar styles */}
      <style>{`
        /* Custom scrollbar for textarea only */
        textarea::-webkit-scrollbar {
          width: 6px;
        }
        
        textarea::-webkit-scrollbar-track {
          background: #1a1a1a;
          border-radius: 3px;
        }
        
        textarea::-webkit-scrollbar-thumb {
          background: ${primaryColor}80;
          border-radius: 3px;
        }
        
        textarea::-webkit-scrollbar-thumb:hover {
          background: ${primaryColor};
        }
        
        /* For Firefox */
        textarea {
          scrollbar-width: thin;
          scrollbar-color: ${primaryColor}80 #1a1a1a;
        }
        
        /* For the messages scroll area */
        .messages-scroll-area::-webkit-scrollbar {
          width: 4px;
        }
        
        .messages-scroll-area::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .messages-scroll-area::-webkit-scrollbar-thumb {
          background: ${borderColor};
          border-radius: 2px;
        }
        
        .messages-scroll-area::-webkit-scrollbar-thumb:hover {
          background: ${primaryColor}80;
        }

        /* Mobile optimizations */
          .mobile-p-2 {
            padding: 8px !important;
          }
        }

        /* Markdown Styles */
        .markdown-content .markdown-paragraph {
          margin-bottom: 0.5rem;
        }
        .markdown-content .markdown-paragraph:last-child {
          margin-bottom: 0;
        }
        .markdown-content ul, .markdown-content ol {
          margin-left: 1.25rem;
          margin-bottom: 0.5rem;
          list-style-position: outside;
        }
        .markdown-content ul {
          list-style-type: disc;
        }
        .markdown-content ol {
          list-style-type: decimal;
        }
        .markdown-content li {
          margin-bottom: 0.25rem;
        }
        .markdown-content strong {
          font-weight: 700;
          color: inherit;
        }
        .markdown-content code {
          background-color: rgba(255,255,255,0.1);
          padding: 0.1rem 0.3rem;
          border-radius: 4px;
          font-family: monospace;
        }

        /* Sidebar Styles */
        .sidebar {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          width: 260px;
          flex-shrink: 0;
          height: 100vh;
          background: #050505;
          border-right: 1px solid ${borderColor};
          display: flex;
          flex-direction: column;
          z-index: 40;
        }
        .sidebar.collapsed {
          width: 0;
          overflow: hidden;
          border-right-width: 0;
        }
        .sidebar-overlay {
          display: none;
        }
        @media (max-width: 768px) {
          .sidebar {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
          }
          .sidebar.collapsed {
            transform: translateX(-100%);
            width: 260px;
          }
          .sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            backdrop-filter: blur(2px);
            z-index: 35;
          }
        }
        .session-item {
          transition: background 0.2s;
          cursor: pointer;
        }
        .session-item:hover {
          background: #1a1a1a;
        }
        .session-item.active {
          background: #1a1a1a;
          border-left: 2px solid ${primaryColor};
        }
      `}</style>

        <div className="flex-1 flex flex-col w-full px-2 sm:px-3 md:px-4 py-2 sm:py-3 gap-2 sm:gap-3 overflow-hidden relative">
        {/* Ad Builder Panel */}
        {activeTab === "adBuilder" && (
          <div className="absolute inset-0 z-20 flex flex-col bg-[#000] p-4 sm:p-8 overflow-y-auto messages-scroll-area">
            <div className="mx-auto w-full space-y-8 pb-20">
              <div className="flex items-center justify-end">
                <button 
                  onClick={() => setActiveTab("chat")}
                  className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-all flex items-center gap-2 text-xs"
                >
                  <FaTimes size={14} /> Close Builder
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Scene */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Ad Type / Scene</label>
                  <textarea 
                    value={adScene}
                    onChange={(e) => setAdScene(e.target.value)}
                    placeholder="Describe the visual scene..."
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none min-h-[80px]"
                  />
                </div>

                {/* Style */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Visual Style</label>
                  <textarea 
                    value={adStyle}
                    onChange={(e) => setAdStyle(e.target.value)}
                    placeholder="e.g. professional poster, clean modern layout..."
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none min-h-[80px]"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#5bf0a5]">
                  <div className="h-px flex-1 bg-white/10"></div>
                  <span className="text-[10px] uppercase tracking-widest font-bold">Text Elements</span>
                  <div className="h-px flex-1 bg-white/10"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Headline <span className="text-red-400">*</span></label>
                    <input 
                      type="text"
                      value={adHeadline}
                      onChange={(e) => setAdHeadline(e.target.value)}
                      className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Subheadline</label>
                    <input 
                      type="text"
                      value={adSubheadline}
                      onChange={(e) => setAdSubheadline(e.target.value)}
                      className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Body Lines</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {adBodyLines.map((line, idx) => (
                      <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#222] border border-[#333] text-xs">
                        <span>{line}</span>
                        <button onClick={() => setAdBodyLines(adBodyLines.filter((_, i) => i !== idx))} className="text-white/40 hover:text-red-400">
                          <FaTimes size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={bodyInput}
                      onChange={(e) => setBodyInput(e.target.value)}
                      onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                              e.preventDefault();
                              if (bodyInput.trim()) {
                                  setAdBodyLines([...adBodyLines, bodyInput.trim()]);
                                  setBodyInput("");
                              }
                          }
                      }}
                      placeholder="Add a line and press Enter..."
                      className="flex-1 bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none"
                    />
                    <button 
                      onClick={() => {
                          if (bodyInput.trim()) {
                              setAdBodyLines([...adBodyLines, bodyInput.trim()]);
                              setBodyInput("");
                          }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#222] hover:bg-[#333] text-xs transition-all"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Call to Action</label>
                    <input 
                      type="text"
                      value={adCTA}
                      onChange={(e) => setAdCTA(e.target.value)}
                      className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Footer</label>
                    <input 
                      type="text"
                      value={adFooter}
                      onChange={(e) => setAdFooter(e.target.value)}
                      className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#5bf0a5]">
                  <div className="h-px flex-1 bg-white/10"></div>
                  <span className="text-[10px] uppercase tracking-widest font-bold">Configuration</span>
                  <div className="h-px flex-1 bg-white/10"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Color Palette</label>
                    <input 
                      type="text"
                      value={adColors}
                      onChange={(e) => setAdColors(e.target.value)}
                      placeholder="e.g. navy blue, gold, white"
                      className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Aspect Ratio</label>
                    <select 
                      value={adAspect}
                      onChange={(e) => setAdAspect(e.target.value)}
                      className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none appearance-none"
                    >
                      <option value="portrait">Portrait (960×1280)</option>
                      <option value="landscape">Landscape (1280×960)</option>
                      <option value="square">Square (1024×1024)</option>
                      <option value="wide">Wide (1536×864)</option>
                      <option value="a4">A4 Flyer (864×1216)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Layout Hint</label>
                  <input 
                    type="text"
                    value={adLayout}
                    onChange={(e) => setAdLayout(e.target.value)}
                    placeholder="e.g. bold headline top-center..."
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-sm focus:border-[#5bf0a5]/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-6">
                <button 
                  onClick={handleSendMessage}
                  disabled={isLoading || !adHeadline}
                  className="w-full py-4 rounded-xl bg-[#5bf0a5] text-black font-bold flex items-center justify-center gap-3 shadow-xl shadow-[#5bf0a5]/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Building Ad...
                    </>
                  ) : (
                    <>
                      <FaPaperPlane />
                      Generate Professional Ad
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 flex flex-col rounded-xl md:rounded-2xl border overflow-hidden" style={{ backgroundColor: cardBg, borderColor }}>
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 messages-scroll-area">
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full min-h-[200px]" style={{ color: mutedTextColor }}>
                <div className="text-center px-4">
                  <div className="text-lg mb-2">👋 Welcome to AdGenie!</div>
                  <p className="text-sm">Describe your ad idea or upload an image to get started.</p>
                </div>
              </div>
            )}
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-3 py-2 sm:px-4 sm:py-3 rounded-xl max-w-[90%] sm:max-w-[85%] ${m.isUser ? "rounded-br-none" : "rounded-bl-none"}`}
                  style={{ backgroundColor: m.isUser ? primaryColor : "#222", color: m.isUser ? "#000" : textPrimary }}
                >
                  <div className="markdown-content text-sm sm:text-base">
                    <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={MarkdownComponents}
                    >
                      {m.text}
                    </ReactMarkdown>
                  </div>
                  {m.imageUrl && !m.isGeneratedAd && (
                    <img src={m.imageUrl} alt="Uploaded" className="mt-2 rounded-lg max-h-48 sm:max-h-60 w-auto max-w-full" />
                  )}
                  {m.generatedAds && (
                    <div className="mt-2 sm:mt-3 space-y-2 sm:space-y-3">
                      {m.generatedAds.map((ad) => (
                        <motion.div key={ad.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="cursor-pointer group" onClick={() => handleEditImage(ad)}>
                          <div className="rounded-lg overflow-hidden border transition-all group-hover:border-gray-500" style={{ borderColor }}>
                            <div className="relative">
                              <img src={ad.url} className="w-full h-auto object-contain bg-black/50" style={{ maxHeight: '500px' }} alt="Generated ad" />
                              <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleEditImage(ad); }}
                                  className="p-2 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white border border-white/30 transition-colors shadow-lg" 
                                  title="Advanced Editor"
                                >
                                  <FaEdit size={14} />
                                </button>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleMagicEdit(ad); }}
                                  className="p-2 rounded-full bg-[#5bf0a5]/80 hover:bg-[#5bf0a5] backdrop-blur-md text-black border border-[#5bf0a5]/30 transition-colors shadow-lg" 
                                  title="AI Magic Edit (Remove/Move Objects)"
                                >
                                  <FaMagic size={14} />
                                </button>
                              </div>
                            </div>
                            <div className="p-2 sm:p-3 bg-[#0f0f0f]">
                              <div className="flex justify-between items-center mb-1 sm:mb-2">
                                <span className="text-xs font-medium px-1.5 sm:px-2 py-0.5 sm:py-1 rounded" style={{ backgroundColor: primaryColor + "20", color: primaryColor }}>
                                  {isMobile ? ad.platform.substring(0, 3) : ad.platform}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm line-clamp-2" style={{ color: textPrimary }}>{ad.prompt}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                  
                  {/* Message Actions */}
                  <div className={`flex items-center gap-2 mt-2 pt-2 border-t border-black/5 ${m.isUser ? "justify-end" : "justify-start"}`}>
                    <button 
                      onClick={() => handleCopyMessage(m.id, m.text)}
                      className={`p-1.5 rounded-lg transition-all flex items-center justify-center ${m.isUser ? "hover:bg-black/10 text-black/40" : "hover:bg-white/5 text-white/30 hover:text-white/60"}`}
                      title={copiedId === m.id ? "Copied" : "Copy text"}
                    >
                      {copiedId === m.id ? <Check size={14} className={m.isUser ? "text-black" : "text-[#5bf0a5]"} /> : <Copy size={14} />}
                    </button>
                    
                    <button 
                        onClick={() => handleReEditMessage(m.id, m.text, m.isUser)}
                        className={`p-1.5 rounded-lg transition-all flex items-center justify-center ${m.isUser ? "hover:bg-black/10 text-black/40" : "hover:bg-white/5 text-white/30 hover:text-white/60"}`}
                        title="Re-edit and resend"
                    >
                        <FaEdit size={14} />
                    </button>

                    <button 
                      onClick={() => handleDeleteMessage(m.id)}
                      className={`p-1.5 rounded-lg transition-all flex items-center justify-center ${m.isUser ? "hover:bg-red-500/20 text-black/40 hover:text-red-700" : "hover:bg-red-500/10 text-white/30 hover:text-red-400"}`}
                      title="Delete message"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-sm" style={{ color: mutedTextColor }}>
                <FaSpinner className="animate-spin" /> 
                <span className="text-sm">Generating...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar - Responsive */}
          <div className="border-t p-2 sm:p-3 flex flex-col gap-2" style={{ borderColor }}>
            {/* Image Preview - Mobile friendly */}
            {uploadedImagePreview && (
              <div className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: "#1a1a1a" }}>
                <img 
                  src={uploadedImagePreview} 
                  alt="Preview" 
                  className="h-10 w-10 sm:h-12 sm:w-12 object-cover rounded-lg cursor-pointer border flex-shrink-0" 
                  style={{ borderColor }} 
                />
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm truncate block" style={{ color: textPrimary }}>
                    {uploadedImage?.name ? (uploadedImage.name.length > 20 ? uploadedImage.name.substring(0, 20) + "..." : uploadedImage.name) : "Image to send"}
                  </span>
                  <span className="text-xs" style={{ color: mutedTextColor }}>Ready to send</span>
                </div>
                <button 
                  onClick={() => { setUploadedImage(null); setUploadedImagePreview(null); }} 
                  className="p-1.5 sm:p-2 rounded-lg hover:bg-[#222] transition-colors"
                >
                  <FaTimes size={14} className="sm:size-16" style={{ color: mutedTextColor }} />
                </button>
              </div>
            )}

            {/* Input Controls - Responsive layout */}
            <div className={`flex gap-2 ${isMobile ? 'mobile-flex-col' : 'items-center'}`}>
              {/* Left side controls - Mobile becomes first row */}
              <div className={`flex gap-2 ${isMobile ? 'w-full justify-between mobile-mb-2' : ''}`}>
                {/* Upload Button - Only for GLM or models supporting I2I */}
                {(selectedModel.id === 'glm-image' || selectedModel.provider === 'glm') && (
                  <>
                    <button
                      onClick={() => fileInputRef.current.click()}
                      className={`rounded-lg flex items-center justify-center hover:opacity-80 transition-opacity ${isMobile ? 'w-10 h-10' : 'w-10 h-10 sm:w-11 sm:h-11'}`}
                      style={{ backgroundColor: "#222" }}
                      title="Upload Image"
                    >
                      <FaUpload size={isMobile ? 14 : 16} style={{ color: textPrimary }} />
                    </button>
                    <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleFileUpload} />
                  </>
                )}

                {/* Model Selector - Responsive */}
                <div className={`relative ${isMobile ? 'flex-1' : ''}`} ref={dropdownRef}>
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className={`flex items-center gap-1.5 sm:gap-2 rounded-lg hover:opacity-90 transition-opacity ${isMobile ? 'h-10 px-2 w-full' : 'h-10 sm:h-11 px-2 sm:px-3'}`}
                    style={{ backgroundColor: "#1a1a1a", borderColor, borderWidth: "1px" }}
                  >
                    <FaBrain size={isMobile ? 12 : 14} style={{ color: "#fff" }} />
                    <span style={{ color: primaryColor, fontSize: isMobile ? "12px" : "14px" }} className="truncate">
                      {isMobile && selectedModel.name.length > 10 ? selectedModel.name.substring(0, 8) + "..." : selectedModel.name}
                    </span>
                    <FaChevronDown size={isMobile ? 8 : 10} style={{ color: mutedTextColor }} />
                  </button>

                  {showModelDropdown && (
                    <div 
                      className={`absolute ${isMobile ? 'bottom-full mb-1 left-0 right-0' : 'bottom-full mb-2 left-0'} bg-[#111] border rounded-xl z-30 shadow-lg`}
                      style={{ borderColor, width: isMobile ? '100%' : '240px' }}
                    >
                      {/* Default model always first */}
                      <button
                        key="default"
                        onClick={() => {
                          setSelectedModel(availableModels[0]);
                          setShowModelDropdown(false);
                        }}
                        className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-[#222] text-sm transition-colors border-b"
                        style={{ borderColor }}
                      >
                        <div className="flex items-center gap-2">
                          <FaBrain size={12} style={{ color: primaryColor }} />
                          <span>AdGenie</span>
                        </div>
                        {selectedModel.id === "default" && (
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
                        )}
                      </button>

                      {/* Custom models */}
                      {availableModels.filter(model => model.id !== "default").map((model) => (
                        <div key={model.id} className="group relative">
                          <div
                            onClick={() => {
                              setSelectedModel(model);
                              setShowModelDropdown(false);
                            }}
                            className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-[#222] text-sm transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span style={{ color: mutedTextColor }}>🔧</span>
                              <span className="truncate">{model.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {selectedModel.id === model.id && (
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
                              )}
                              <button
                                onClick={(e) => handleDeleteModel(model.id, e)}
                                className="p-1 rounded hover:bg-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Delete model"
                              >
                                <FaTrash size={10} style={{ color: "#ef4444" }} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Add Model Button */}
                      <button
                        onClick={() => {
                          setShowModelDropdown(false);
                          navigate("/add-model");
                        }}
                        className="w-full px-3 py-2.5 flex items-center gap-2 text-sm hover:bg-[#222] transition-colors border-t"
                        style={{ borderColor, color: primaryColor }}
                      >
                        <FaPlus size={10} /> Add Model
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Textarea and Send Button - Mobile becomes second row */}
              <div className={`flex gap-2 ${isMobile ? 'w-full' : 'flex-1'}`}>
                {/* Textarea */}
                <textarea
                  ref={textareaRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder={isMobile ? "Describe ad idea…" : "Describe your ad idea…"}
                  rows={1}
                  className={`bg-[#1a1a1a] border rounded-xl px-3 sm:px-4 py-2 sm:py-3 resize-none transition-all focus:outline-none ${isMobile ? 'text-sm flex-1' : 'flex-1'}`}
                  style={{ 
                    borderColor: inputText.trim() ? primaryColor + "40" : (uploadedImagePreview ? primaryColor + "40" : borderColor), 
                    color: textPrimary, 
                    minHeight: isMobile ? "40px" : "44px", 
                    maxHeight: "100px",
                    outline: 'none',
                    transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                    boxShadow: inputText.trim() ? `0 0 0 1px ${primaryColor}40` : 'none'
                  }}
                />

                {/* Send Button */}
                <button
                  disabled={!canSend}
                  onClick={handleSendMessage}
                  className={`rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 flex-shrink-0 ${isMobile ? 'w-10 h-10' : 'w-10 h-10 sm:w-12 sm:h-12'}`}
                  style={{ 
                    backgroundColor: primaryColor, 
                    color: "#000",
                    opacity: canSend ? 1 : 0.4,
                    cursor: canSend ? "pointer" : "not-allowed"
                  }}
                  title="Send message"
                >
                  {isLoading ? (
                    <FaSpinner className="animate-spin" size={isMobile ? 14 : 16} />
                  ) : (
                    <FaPaperPlane size={isMobile ? 14 : 16} />
                  )}
                </button>
              </div>
            </div>

            {/* Helper text - Always visible at bottom */}
            <div className="text-[10px] text-center mt-1" style={{ color: mutedTextColor }}>
              Press Enter to send • Shift + Enter for new line
            </div>
          </div>
        </div>

        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111] border border-[#222] rounded-2xl w-full max-w-sm p-6 shadow-2xl overflow-hidden relative">
            <h3 className="text-lg font-bold mb-2">Delete Chat?</h3>
            <p className="text-sm text-white/50 mb-6">This action cannot be undone. All messages in this session will be permanently deleted.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#333] hover:bg-white/5 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteSession(activeSessionId)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 transition-all text-sm font-medium text-white shadow-lg shadow-red-500/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Re-Edit Confirmation Modal */}
      {showReEditModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111] border border-[#222] rounded-2xl w-full max-w-sm p-6 shadow-2xl overflow-hidden relative">
            <div className="w-12 h-12 rounded-full bg-[#5bf0a5]/10 flex items-center justify-center mb-4">
              <FaEdit className="text-[#5bf0a5]" size={20} />
            </div>
            <h3 className="text-lg font-bold mb-2">Re-edit Message?</h3>
            <p className="text-sm text-white/50 mb-6">This will remove the current message and response, and put your text back into the input box for editing.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                    setShowReEditModal(false);
                    setMsgIdToDelete(null);
                    setTextToReEdit("");
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#333] hover:bg-white/5 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={confirmReEditMessage}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#5bf0a5] hover:bg-[#3dd989] transition-all text-sm font-medium text-black shadow-lg shadow-[#5bf0a5]/20"
              >
                Re-edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Message Confirmation Modal */}
      {showDeleteMsgModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111] border border-[#222] rounded-2xl w-full max-w-sm p-6 shadow-2xl overflow-hidden relative">
            <h3 className="text-lg font-bold mb-2">Delete Message?</h3>
            <p className="text-sm text-white/50 mb-6">Are you sure you want to delete this message? If it's a user prompt, the response will also be removed.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                    setShowDeleteMsgModal(false);
                    setMsgIdToDelete(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#333] hover:bg-white/5 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDeleteMessage}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 transition-all text-sm font-medium text-white shadow-lg shadow-red-500/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Model Confirmation Modal */}
      {showDeleteModelModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111] border border-[#222] rounded-2xl w-full max-w-sm p-6 shadow-2xl overflow-hidden relative">
            <h3 className="text-lg font-bold mb-2">Delete Model?</h3>
            <p className="text-sm text-white/50 mb-6">Are you sure you want to remove this custom model configuration? This cannot be undone.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                    setShowDeleteModelModal(false);
                    setModelToDelete(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#333] hover:bg-white/5 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDeleteModel}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 transition-all text-sm font-medium text-white shadow-lg shadow-red-500/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111] border border-[#222] rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-lg text-white/50 hover:text-white"
            >
              <FaTimes size={16} />
            </button>
            
            <h3 className="text-lg font-bold mb-2">Share Chat</h3>
            <p className="text-sm text-white/50 mb-6">Grateful for this chat? Share it with your friends or colleagues.</p>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <div className="text-sm font-semibold">Public Sharing</div>
                  <div className="text-[11px] text-white/40">Toggle to make this chat viewable via link</div>
                </div>
                <button 
                  onClick={() => toggleShare(activeSessionId, isPublic)}
                  className={`w-11 h-6 rounded-full transition-all relative ${isPublic ? 'bg-[#5bf0a5]' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${isPublic ? 'right-1' : 'left-1'}`} />
                </button>
              </div>

              {isPublic && (
                <div className="space-y-2">
                  <div className="text-[10px] uppercase tracking-widest text-white/30 font-bold px-1">Share Link</div>
                  <div className="flex gap-2">
                    <input 
                      readOnly 
                      value={shareLink}
                      className="flex-1 bg-black border border-[#222] rounded-xl px-3 py-2 text-xs text-white/60 focus:outline-none"
                    />
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(shareLink);
                        setCopiedShareLink(true);
                        setTimeout(() => setCopiedShareLink(false), 2000);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#5bf0a5] text-black text-xs font-bold hover:scale-105 transition-all flex items-center gap-2"
                    >
                      {copiedShareLink ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatbotPage;