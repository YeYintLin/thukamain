import { useState, useRef, useEffect, useCallback } from "react";
import "./App.css";
import ChatInterface from "./components/ChatInterface";

const gradeSubjects = {
  gradekg: [
    { value: "basic_writing", label: "basic_writing" },
    { value: "writing_myanmar_alphabet", label: "writing_myanmar_alphabet" },
    { value: "writing_myanmar_numbers", label: "writing_myanmar_numbers" },
    { value: "writing_english_alphabet", label: "writing_english_alphabet" },
    { value: "writing_english_numbers", label: "writing_english_numbers" },
    { value: "reading_myanmar", label: "reading_myanmar" },
    { value: "reading_english", label: "reading_english" },
    { value: "speaking_myanmar", label: "speaking_myanmar" },
    { value: "science_animals", label: "science_animals" },
    { value: "science_plants", label: "science_plants" },
    { value: "science_self_family_environment", label: "science_self_family_environment" },
    { value: "science_earth_universe", label: "science_earth_universe" },
    { value: "arts_music", label: "arts_music" },
    { value: "arts_painting", label: "arts_painting" },
    { value: "arts_handicraft", label: "arts_handicraft" },
    { value: "health_personal", label: "health_personal" },
    { value: "poetry_english", label: "poetry_english" },
    { value: "story_english_1", label: "story_english_1" },
    { value: "story_english_2", label: "story_english_2" }
  ],
  grade1: [
    { value: "myanmar", label: "myanmar" },
    { value: "english", label: "english" },
    { value: "math", label: "math" },
    { value: "science", label: "science" },
    { value: "morality_and_civic", label: "morality_and_civic" },
    { value: "social_studies", label: "social_studies" }
  ],
  grade2: [
    { value: "myanmar", label: "myanmar" },
    { value: "english", label: "english" },
    { value: "math", label: "math" },
    { value: "science", label: "science" },
    { value: "morality_and_civic", label: "morality_and_civic" },
    { value: "social_studies", label: "social_studies" }
  ],
  grade3: [
    { value: "myanmar", label: "myanmar" },
    { value: "english", label: "english" },
    { value: "math", label: "math" },
    { value: "science", label: "science" },
    { value: "morality_and_civic", label: "morality_and_civic" },
    { value: "social_studies", label: "social_studies" }
  ],
  grade4: [
    { value: "myanmar", label: "myanmar" },
    { value: "english", label: "english" },
    { value: "math", label: "math" },
    { value: "science", label: "science" },
    { value: "geography_history", label: "geography_history" },
    { value: "visual_art", label: "visual_art" },
    { value: "morality_and_civic", label: "morality_and_civic" },
    { value: "life_skills", label: "life_skills" },
    { value: "performing_arts", label: "performing_arts" },
    { value: "physical_education", label: "physical_education" },
    { value: "social_studies", label: "social_studies" }
  ],
  grade5: [
    { value: "myanmar", label: "myanmar" },
    { value: "english", label: "english" },
    { value: "math", label: "math" },
    { value: "science", label: "science" },
    { value: "geography_history", label: "geography_history" },
    { value: "visual_art", label: "visual_art" },
    { value: "morality_and_civic", label: "morality_and_civic" },
    { value: "life_skills", label: "life_skills" },
    { value: "performing_arts", label: "performing_arts" },
    { value: "physical_education", label: "physical_education" },
    { value: "social_studies", label: "social_studies" }
  ],
  grade6: [
    { value: "myanmar", label: "myanmar" },
    { value: "english", label: "english" },
    { value: "math_one", label: "math_one" },
    { value: "math_two", label: "math_two" },
    { value: "science", label: "science" },
    { value: "geography", label: "geography" },
    { value: "history", label: "history" },
    { value: "morality_and_civic", label: "morality_and_civic" }
  ],
  grade7: [],
  grade8: [],
  grade9: [],
  grade10: [],
  grade11: [],
  grade12: []
};


function App() {
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");
  const [started, setStarted] = useState(false);
  const [showSelector, setShowSelector] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [showKnowledgeModal, setShowKnowledgeModal] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiPrompt, setAiPrompt] = useState(() => {
    try {
      return localStorage.getItem("aiPrompt") || "";
    } catch {
      return "";
    }
  });
  const [aiTemperature, setAiTemperature] = useState(() => {
    try {
      const stored = localStorage.getItem("aiTemperature");
      return stored ? Number(stored) : 0.7;
    } catch {
      return 0.7;
    }
  });
  const [aiRestrictions, setAiRestrictions] = useState(() => {
    try {
      return localStorage.getItem("aiRestrictions") || "";
    } catch {
      return "";
    }
  });
  const [aiCustomPreset, setAiCustomPreset] = useState(() => {
    try {
      const raw = localStorage.getItem("aiCustomPreset");
      return raw ? JSON.parse(raw) : { prompt: "", temperature: 0.8, restrictions: "" };
    } catch {
      return { prompt: "", temperature: 0.8, restrictions: "" };
    }
  });
  const [aiCustomSaved, setAiCustomSaved] = useState(() => {
    try {
      return localStorage.getItem("aiCustomSaved") === "true";
    } catch {
      return false;
    }
  });
  const [historyChats, setHistoryChats] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [knowledgeGrade, setKnowledgeGrade] = useState("");
  const [knowledgeSubject, setKnowledgeSubject] = useState("");
  const [knowledgeChapter, setKnowledgeChapter] = useState("");
  const [knowledgeText, setKnowledgeText] = useState("");
  const [knowledgeFile, setKnowledgeFile] = useState(null);
  const [knowledgeItems, setKnowledgeItems] = useState([]);
  const [knowledgeSaving, setKnowledgeSaving] = useState(false);
  const [knowledgeError, setKnowledgeError] = useState("");
  const [knowledgeEditingId, setKnowledgeEditingId] = useState("");

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);

  const canStart = grade && subject;
  const canChat = started && !showSelector;

  const isLocalDev =
    window.location.hostname === "localhost" &&
    ["3000", "3030"].includes(window.location.port);

  const API_BASE =
    process.env.REACT_APP_API_BASE ||
    (isLocalDev
      ? "http://localhost:5000"
      : `http://${window.location.hostname}:5000`);

  const handleStartChat = () => {
    setStarted(true);
    setShowSelector(false);
    setMessages([]);
  };
  const handleNewChat = () => {
    setShowHistory(false);
    setShowKnowledgeModal(false);
    setShowAiPanel(false);
    setStarted(false);
    setShowSelector(true);
    setMessages([]);
    setInput("");
  };
  const handleToggleHistory = () => setShowHistory(prev => !prev);
  const openKnowledgeModal = () => setShowKnowledgeModal(true);
  const closeKnowledgeModal = () => setShowKnowledgeModal(false);
  const handleHistorySelect = chat => {
    if (!chat) return;
    if (chat.messages?.length) {
      setMessages(chat.messages.map(m => ({
        role: m.role,
        text: m.text,
        videos: m.videos || [],
        time: m.createdAt || new Date().toISOString()
      })));
    } else {
      setMessages([]);
    }
    setGrade(chat.grade || "");
    setSubject(chat.subject || "");
    setStarted(true);
    setShowSelector(false);
    setShowHistory(false);
  };
  const handleKnowledgeGradeChange = e => {
    setKnowledgeGrade(e.target.value);
    setKnowledgeSubject("");
  };
  const handleKnowledgeSubjectChange = e => setKnowledgeSubject(e.target.value);
  const handleKnowledgeChapterChange = e => setKnowledgeChapter(e.target.value);
  const handleKnowledgeTextChange = e => setKnowledgeText(e.target.value);
  const handleKnowledgeFileChange = e => setKnowledgeFile(e.target.files?.[0] || null);

  // Generate userId for local chat storage
  const getUserId = () => {
    const existing = localStorage.getItem("userId");
    if (existing) return existing;

    if (crypto?.randomUUID) return crypto.randomUUID();

    if (crypto?.getRandomValues) {
      const buf = new Uint8Array(16);
      crypto.getRandomValues(buf);
      return Array.from(buf, b => b.toString(16).padStart(2, "0")).join("");
    }

    return `uid_${Math.random().toString(36).slice(2)}${Date.now()}`;
  };

  const userId = useRef(getUserId());
  useEffect(() => {
    localStorage.setItem("userId", userId.current);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("aiPrompt", aiPrompt || "");
      localStorage.setItem("aiTemperature", String(aiTemperature ?? 0.7));
      localStorage.setItem("aiRestrictions", aiRestrictions || "");
      localStorage.setItem("aiCustomPreset", JSON.stringify(aiCustomPreset));
      localStorage.setItem("aiCustomSaved", aiCustomSaved ? "true" : "false");
    } catch {
      // ignore storage errors
    }
  }, [aiPrompt, aiTemperature, aiRestrictions, aiCustomPreset, aiCustomSaved]);

  /* =======================
     Send message
  ======================= */
  const sendMessage = async () => {
    if (!input.trim() || !canChat) return;

    const userMessage = input;
    const timestamp = new Date().toISOString();
    const userEntry = { role: "user", text: userMessage, time: timestamp };
    const baseMessages = [...messages, userEntry];

    setMessages(baseMessages);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          subject,
          message: userMessage,
          userId: userId.current,
          systemPrompt: aiPrompt,
          temperature: aiTemperature,
          restrictions: aiRestrictions
        })
      });

      const responseText = await res.text();
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (error) {
        throw new Error("Chat API returned invalid JSON");
      }

      if (!res.ok || !data?.reply) {
        const errorMessage = data?.error || data?.message || "Chat API error";
        throw new Error(errorMessage);
      }

      const aiEntry = {
        role: "ai",
        text: data.reply.text || "AI did not send a reply.",
        text_en: data.reply_en?.text,
        videos: data.reply.videos || [],
        time: new Date().toISOString()
      };
      const updatedMessages = [...baseMessages, aiEntry];

      setMessages(updatedMessages);

      // save history
      fetch(`${API_BASE}/api/history`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          subject,
          userId: userId.current,
          messages: updatedMessages.map(m => ({
            role: m.role,
            text: m.text,
            videos: m.videos || [],
            createdAt: new Date(m.time || Date.now())
          }))
        })
      }).catch(err => console.error("Failed to save chat history", err));

    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: "ai", text: "? Server error", time: new Date().toISOString() }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  /* =======================
     Effects
  ======================= */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [input]);

  useEffect(() => {
    if (!showHistory) return;
    const loadHistory = async () => {
      setHistoryLoading(true);
      setHistoryError("");
      try {
        const res = await fetch(`${API_BASE}/api/history?userId=${userId.current}`);
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (e) {
          throw new Error("History API returned invalid JSON");
        }
        if (!res.ok) {
          throw new Error(data?.error || "Failed to fetch history");
        }
        setHistoryChats(Array.isArray(data) ? data : []);
      } catch (err) {
        setHistoryError(err.message || "Failed to fetch history");
      } finally {
        setHistoryLoading(false);
      }
    };
    loadHistory();
  }, [showHistory, API_BASE]);

  const loadKnowledge = useCallback(async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.grade) params.set("grade", filters.grade);
      if (filters.subject) params.set("subject", filters.subject);
      if (filters.chapter) params.set("chapter", filters.chapter);
      const qs = params.toString();
      const res = await fetch(`${API_BASE}/api/knowledge${qs ? `?${qs}` : ""}`);
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Knowledge API returned non-JSON:", text);
        return;
      }
      if (!res.ok) {
        console.error("Knowledge API error:", data?.error || text);
        return;
      }
      setKnowledgeItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      console.error("Failed to load knowledge", err);
    }
  }, [API_BASE]);

  useEffect(() => {
    if (!showKnowledgeModal) return;
    loadKnowledge({
      grade: knowledgeGrade,
      subject: knowledgeSubject,
      chapter: knowledgeChapter
    });
  }, [showKnowledgeModal, knowledgeGrade, knowledgeSubject, knowledgeChapter, loadKnowledge]);

  const handleKnowledgeSubmit = async () => {
    if (!knowledgeGrade || !knowledgeSubject) {
      setKnowledgeError("Please select grade and subject.");
      return;
    }

    if (!knowledgeText.trim() && !knowledgeFile) {
      setKnowledgeError("Please provide text or a PDF.");
      return;
    }

    setKnowledgeSaving(true);
    setKnowledgeError("");

    try {
      const formData = new FormData();
      formData.append("grade", knowledgeGrade);
      formData.append("subject", knowledgeSubject);
      if (knowledgeText.trim()) formData.append("text", knowledgeText.trim());
      if (knowledgeChapter.trim()) formData.append("chapter", knowledgeChapter.trim());
      if (knowledgeFile) formData.append("file", knowledgeFile);

      const isEdit = Boolean(knowledgeEditingId);
      const res = await fetch(`${API_BASE}/api/knowledge${isEdit ? `/${knowledgeEditingId}` : ""}`, {
        method: isEdit ? "PUT" : "POST",
        body: formData
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        setKnowledgeError("Upload failed (server returned non-JSON)");
        return;
      }
      if (!res.ok) {
        setKnowledgeError(data?.error || "Upload failed");
      } else {
        setKnowledgeText("");
        setKnowledgeChapter("");
        setKnowledgeFile(null);
        setKnowledgeGrade("");
        setKnowledgeSubject("");
        setKnowledgeEditingId("");
        await loadKnowledge();
      }
    } catch (err) {
      setKnowledgeError("Upload failed");
    } finally {
      setKnowledgeSaving(false);
    }
  };

  const startEditKnowledge = item => {
    setKnowledgeEditingId(item._id || item.id || "");
    setKnowledgeGrade(item.grade || "");
    setKnowledgeSubject(item.subject || "");
    setKnowledgeChapter(item.chapter || "");
    setKnowledgeText(item.text || "");
    setKnowledgeFile(null);
    setKnowledgeError("");
  };

  const cancelEditKnowledge = () => {
    setKnowledgeEditingId("");
    setKnowledgeGrade("");
    setKnowledgeSubject("");
    setKnowledgeChapter("");
    setKnowledgeText("");
    setKnowledgeFile(null);
    setKnowledgeError("");
  };

  const deleteKnowledge = async id => {
    if (!id) return;
    try {
      const res = await fetch(`${API_BASE}/api/knowledge/${id}`, {
        method: "DELETE"
      });
      if (!res.ok) {
        const text = await res.text();
        console.error("Delete failed:", text);
        return;
      }
      await loadKnowledge({
        grade: knowledgeGrade,
        subject: knowledgeSubject,
        chapter: knowledgeChapter
      });
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <>
      <ChatInterface
        gradeSubjects={gradeSubjects}
        grade={grade}
        subject={subject}
        started={started}
        showSelector={showSelector}
        showHistory={showHistory}
        showKnowledgeModal={showKnowledgeModal}
        showAiPanel={showAiPanel}
        historyChats={historyChats}
        historyLoading={historyLoading}
        historyError={historyError}
        messages={messages}
        isTyping={isTyping}
        input={input}
        canStart={canStart}
        canChat={canChat}
        sendMessage={sendMessage}
        setGrade={setGrade}
        setSubject={setSubject}
        onNewChat={handleNewChat}
        toggleSelector={() => setShowSelector(true)}
        toggleHistory={handleToggleHistory}
        openKnowledgeModal={openKnowledgeModal}
        closeKnowledgeModal={closeKnowledgeModal}
        openAiPanel={() => setShowAiPanel(true)}
        closeAiPanel={() => setShowAiPanel(false)}
        onHistorySelect={handleHistorySelect}
        onStartChat={handleStartChat}
        chatEndRef={chatEndRef}
        textareaRef={textareaRef}
        setInput={setInput}
        knowledgeGrade={knowledgeGrade}
        knowledgeSubject={knowledgeSubject}
        knowledgeChapter={knowledgeChapter}
        knowledgeText={knowledgeText}
        knowledgeFile={knowledgeFile}
        knowledgeItems={knowledgeItems}
        knowledgeSaving={knowledgeSaving}
        knowledgeError={knowledgeError}
        knowledgeEditingId={knowledgeEditingId}
        onGradeChange={handleKnowledgeGradeChange}
        onSubjectChange={handleKnowledgeSubjectChange}
        onChapterChange={handleKnowledgeChapterChange}
        onTextChange={handleKnowledgeTextChange}
        onFileChange={handleKnowledgeFileChange}
        handleKnowledgeSubmit={handleKnowledgeSubmit}
        startEditKnowledge={startEditKnowledge}
        cancelEditKnowledge={cancelEditKnowledge}
        deleteKnowledge={deleteKnowledge}
        aiPrompt={aiPrompt}
        setAiPrompt={setAiPrompt}
        aiTemperature={aiTemperature}
        setAiTemperature={setAiTemperature}
        aiRestrictions={aiRestrictions}
        setAiRestrictions={setAiRestrictions}
        aiCustomPreset={aiCustomPreset}
        setAiCustomPreset={setAiCustomPreset}
        aiCustomSaved={aiCustomSaved}
        setAiCustomSaved={setAiCustomSaved}
      />
    </>
  );
}

export default App;
