import { FaGear } from "react-icons/fa6";
import { LiaTelegramPlane } from "react-icons/lia";
import { FaArrowAltCircleLeft } from "react-icons/fa";
import { BsFillTvFill } from "react-icons/bs";
import SearchHistorySidebar from "../searchHistorySideBar";
import { useEffect, useMemo, useState } from "react";
import KnowledgeModal from "./KnowledgeModal";

export default function ChatInterface({
  gradeSubjects,
  grade,
  subject,
  started,
  showSelector,
  showHistory,
  showKnowledgeModal,
  showAiPanel,
  historyChats,
  historyLoading,
  historyError,
  messages,
  isTyping,
  input,
  canStart,
  canChat,
  sendMessage,
  setGrade,
  setSubject,
  onNewChat,
  toggleSelector,
  toggleHistory,
  openKnowledgeModal,
  closeKnowledgeModal,
  openAiPanel,
  closeAiPanel,
  onHistorySelect,
  onStartChat,
  chatEndRef,
  textareaRef,
  setInput,
  aiPrompt,
  setAiPrompt,
  aiTemperature,
  setAiTemperature,
  aiRestrictions,
  setAiRestrictions,
  aiCustomPreset,
  setAiCustomPreset,
  aiCustomSaved,
  setAiCustomSaved,
  knowledgeGrade,
  knowledgeSubject,
  knowledgeChapter,
  knowledgeText,
  knowledgeFile,
  knowledgeItems,
  knowledgeSaving,
  knowledgeError,
  knowledgeEditingId,
  onGradeChange,
  onSubjectChange,
  onChapterChange,
  onTextChange,
  onFileChange,
  handleKnowledgeSubmit,
  startEditKnowledge,
  cancelEditKnowledge,
  deleteKnowledge
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const isEmptyState = !started && messages.length === 0;
  const [draftPrompt, setDraftPrompt] = useState(aiPrompt);
  const [draftTemperature, setDraftTemperature] = useState(aiTemperature);
  const [draftRestrictions, setDraftRestrictions] = useState(aiRestrictions);
  const headerTitle = showKnowledgeModal
    ? "Knowledge"
    : showAiPanel
      ? "AI control"
    : showHistory
      ? "Previous chat"
      : "Thukamain";

  useEffect(() => {
    if (!showAiPanel) return;
    setDraftPrompt(aiPrompt);
    setDraftTemperature(aiTemperature);
    setDraftRestrictions(aiRestrictions);
  }, [showAiPanel, aiPrompt, aiTemperature, aiRestrictions]);

  const hasAiChanges = useMemo(() => {
    return (
      draftPrompt !== aiPrompt ||
      draftTemperature !== aiTemperature ||
      draftRestrictions !== aiRestrictions
    );
  }, [draftPrompt, draftTemperature, draftRestrictions, aiPrompt, aiTemperature, aiRestrictions]);

  const isPreset = useMemo(() => {
    const strict = draftPrompt === "Answer briefly in bullet points." && draftTemperature === 0.3 && draftRestrictions === "";
    const standard = draftPrompt === "Explain clearly with examples." && draftTemperature === 0.7 && draftRestrictions === "";
    const creative = draftPrompt === "Be creative and engaging, but stay on-topic." && draftTemperature === 0.9 && draftRestrictions === "";
    const reset = draftPrompt === "" && draftTemperature === 0.7 && draftRestrictions === "";
    return { strict, standard, creative, reset, any: strict || standard || creative || reset };
  }, [draftPrompt, draftTemperature, draftRestrictions]);

  return (
    <div className={`app-shell ${sidebarOpen ? "" : "sidebar-collapsed"}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">TechKhit</div>
          <div className="container">
            <input
              className="label-check"
              id="sidebar-toggle"
              type="checkbox"
              checked={sidebarOpen}
              onChange={() => setSidebarOpen(prev => !prev)}
              aria-label="Toggle sidebar"
            />
            <label htmlFor="sidebar-toggle" className="hamburger-label" title="Toggle sidebar">
              <div className="line1"></div>
              <div className="line2"></div>
              <div className="line3"></div>
            </label>
          </div>
        </div>
        <div className="sidebar-group">
          <button
            className="sidebar-item"
            type="button"
            onClick={onNewChat}
          >
            New chat
          </button>
          <button
            className="sidebar-item"
            type="button"
            onClick={() => {
              if (showHistory) return;
              if (showKnowledgeModal) closeKnowledgeModal();
              if (showAiPanel) closeAiPanel();
              toggleHistory();
            }}
          >
            Previous chat
          </button>
          <button
            className="sidebar-item"
            type="button"
            onClick={() => {
              if (showKnowledgeModal) return;
              if (showHistory) toggleHistory();
              if (showAiPanel) closeAiPanel();
              openKnowledgeModal();
            }}
          >
            Knowledge
          </button>
          <button
            className="sidebar-item"
            type="button"
            onClick={() => {
              if (showAiPanel) return;
              if (showHistory) toggleHistory();
              if (showKnowledgeModal) closeKnowledgeModal();
              openAiPanel();
            }}
          >
            AI control
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <div className="chat-header">
          <div className="chat-title">
            <div className="chat-title-name">{headerTitle}</div>
          </div>
          <div className="chat-actions">
            {started && !showSelector && (
              <button
                className="icon-btn"
                onClick={toggleSelector}
                title="Change Grade / Subject"
              >
                <FaGear />
              </button>
            )}
          </div>
        </div>

        <div className="chat-content">
          {showAiPanel ? (
            <div className="ai-page">
              <div className="ai-panel">
                <div className="ai-panel-row">
                  <label className="ai-panel-label">Presets</label>
                  <div className="ai-panel-presets">
                    <button
                      type="button"
                      className={isPreset.strict ? "active" : ""}
                      onClick={() => {
                        setDraftPrompt("Answer briefly in bullet points.");
                        setDraftTemperature(0.3);
                        setDraftRestrictions("");
                      }}
                    >
                      Strict
                    </button>
                    <button
                      type="button"
                      className={isPreset.standard ? "active" : ""}
                      onClick={() => {
                        setDraftPrompt("Explain clearly with examples.");
                        setDraftTemperature(0.7);
                        setDraftRestrictions("");
                      }}
                    >
                      Standard
                    </button>
                    <button
                      type="button"
                      className={isPreset.creative ? "active" : ""}
                      onClick={() => {
                        setDraftPrompt("Be creative and engaging, but stay on-topic.");
                        setDraftTemperature(0.9);
                        setDraftRestrictions("");
                      }}
                    >
                      Creative
                    </button>
                    <button
                      type="button"
                      className={isPreset.reset ? "active" : ""}
                      onClick={() => {
                        setDraftPrompt("");
                        setDraftTemperature(0.7);
                        setDraftRestrictions("");
                      }}
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      className={aiCustomSaved && (draftPrompt === aiCustomPreset.prompt && draftTemperature === aiCustomPreset.temperature && draftRestrictions === aiCustomPreset.restrictions) ? "active" : ""}
                      onClick={() => {
                        if (!aiCustomSaved) return;
                        setDraftPrompt(aiCustomPreset.prompt || "");
                        setDraftTemperature(typeof aiCustomPreset.temperature === "number" ? aiCustomPreset.temperature : 0.8);
                        setDraftRestrictions(aiCustomPreset.restrictions || "");
                      }}
                    >
                      Custom
                    </button>
                  </div>
                </div>
                <div className="ai-panel-row">
                  <label className="ai-panel-label">AI Prompt</label>
                  <textarea
                    className="ai-panel-textarea"
                    value={draftPrompt}
                    onChange={e => setDraftPrompt(e.target.value)}
                    placeholder="Optional instructions for the AI (e.g., be concise, use bullet points)"
                    rows={4}
                  />
                </div>
                <div className="ai-panel-row">
                  <label className="ai-panel-label">Restrictions</label>
                  <textarea
                    className="ai-panel-textarea"
                    value={draftRestrictions}
                    onChange={e => setDraftRestrictions(e.target.value)}
                    placeholder="What the AI must avoid or never do"
                    rows={3}
                  />
                </div>
                <div className="ai-panel-row">
                  <label className="ai-panel-label">Temperature</label>
                  <div className="ai-panel-slider">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={draftTemperature}
                      onChange={e => setDraftTemperature(Number(e.target.value))}
                    />
                    <span className="ai-panel-value">{draftTemperature.toFixed(1)}</span>
                  </div>
                </div>
                <div className="ai-panel-actions">
                  <button
                    type="button"
                    className="ai-panel-apply"
                    disabled={!hasAiChanges}
                    onClick={() => {
                      setAiPrompt(draftPrompt);
                      setAiTemperature(draftTemperature);
                      setAiRestrictions(draftRestrictions);
                      if (!isPreset.any) {
                        setAiCustomPreset({
                          prompt: draftPrompt,
                          temperature: draftTemperature,
                          restrictions: draftRestrictions
                        });
                        setAiCustomSaved(true);
                      }
                    }}
                  >
                    Apply changes
                  </button>
                  <button
                    type="button"
                    className="ai-panel-save"
                    onClick={() => {
                      setAiCustomPreset({
                        prompt: draftPrompt,
                        temperature: draftTemperature,
                        restrictions: draftRestrictions
                      });
                      setAiCustomSaved(true);
                    }}
                  >
                    Save as Custom
                  </button>
                  {hasAiChanges && <span className="ai-panel-hint">Unsaved changes</span>}
                </div>
              </div>
            </div>
          ) : showKnowledgeModal ? (
            <KnowledgeModal
              inline
              show={showKnowledgeModal}
              gradeSubjects={gradeSubjects}
              knowledgeGrade={knowledgeGrade}
              knowledgeSubject={knowledgeSubject}
              knowledgeChapter={knowledgeChapter}
              knowledgeText={knowledgeText}
              knowledgeFile={knowledgeFile}
              knowledgeItems={knowledgeItems}
              knowledgeSaving={knowledgeSaving}
              knowledgeError={knowledgeError}
              knowledgeEditingId={knowledgeEditingId}
              onClose={closeKnowledgeModal}
              onGradeChange={onGradeChange}
              onSubjectChange={onSubjectChange}
              onChapterChange={onChapterChange}
              onTextChange={onTextChange}
              onFileChange={onFileChange}
              handleKnowledgeSubmit={handleKnowledgeSubmit}
              startEditKnowledge={startEditKnowledge}
              cancelEditKnowledge={cancelEditKnowledge}
              deleteKnowledge={deleteKnowledge}
            />
          ) : showHistory ? (
            <div className="history-page">
              <SearchHistorySidebar
                chats={historyChats}
                loading={historyLoading}
                error={historyError}
                onSelect={onHistorySelect}
              />
            </div>
          ) : (
            <>

            {showSelector && (
              <div className="select-box">
                <select
                  value={grade}
                  onChange={e => {
                    setGrade(e.target.value);
                    setSubject("");
                  }}
                >
                  <option value="">Select Grade</option>
                  <option value="gradekg">Kindergarten</option>
                  <option value="grade1"> Grade 1</option>
                  <option value="grade2">Grade 2</option>
                  <option value="grade3">Grade 3</option>
                  <option value="grade4">Grade 4</option>
                  <option value="grade5">Grade 5</option>
                </select>

                <select
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  disabled={!grade}
                >
                  <option value="">Select Subject</option>
                  {grade && gradeSubjects[grade].map(sub => (
                    <option key={sub.value} value={sub.value}>
                      {sub.label}
                    </option>
                  ))}
                </select>

                <button
                  className="start-btn"
                  disabled={!canStart}
                  onClick={onStartChat}
                >
                  <FaArrowAltCircleLeft className="hover-icon" />
                </button>
              </div>
            )}

            <div className={`chat-box ${isEmptyState ? "is-empty" : ""}`}>
              {isEmptyState && (
                <div className="empty-state">
                  Where should we begin?
                </div>
              )}

              {!isEmptyState && messages.map((m, i) => (
                <div key={i} className={`message ${m.role}`}>
                  <p>{m.text}</p>
                  <small>
                    {new Date(m.time).toLocaleTimeString()}
                  </small>

                  {m.videos && m.videos.length > 0 && m.videos.map(video => (
                    <div key={video.video_id} className="video-link">
                      <a href={video.embed_url} target="_blank" rel="noreferrer">
                        <BsFillTvFill /> {video.title_en}
                      </a>
                    </div>
                  ))}
                </div>
              ))}

              {isTyping && (
                <div className="message ai">
                  <div className="typing-spinner" aria-live="polite">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            <div className="input-area">
              <textarea
                ref={textareaRef}
                value={input}
                disabled={!canChat}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={
                  canChat ? "Ask anything" : "Select grade & subject first"
                }
                className="chat-input"
                rows={1}
              />
              <button
                className="send-btn"
                onClick={sendMessage}
                disabled={!input.trim() || !canChat || isTyping}
              >
                <LiaTelegramPlane />
              </button>
            </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
