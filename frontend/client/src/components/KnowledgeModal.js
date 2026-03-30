import { RxCross2 } from "react-icons/rx";

export default function KnowledgeModal({
  show,
  inline = false,
  gradeSubjects,
  knowledgeGrade,
  knowledgeSubject,
  knowledgeChapter,
  knowledgeText,
  knowledgeFile,
  knowledgeItems,
  knowledgeSaving,
  knowledgeError,
  knowledgeEditingId,
  onClose,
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
  if (!show) return null;

  const modal = (
    <div className={`knowledge-modal${inline ? " inline" : ""}`}>
      <div className="knowledge-form">
        <div className="knowledge-field">
          <label>Grade</label>
          <select
            value={knowledgeGrade}
            onChange={onGradeChange}
          >
            <option value="">Select Grade</option>
            <option value="gradekg">Kindergarten</option>
            <option value="grade1">Grade 1</option>
            <option value="grade2">Grade 2</option>
            <option value="grade3">Grade 3</option>
            <option value="grade4">Grade 4</option>
            <option value="grade5">Grade 5</option>
          </select>
        </div>

        <div className="knowledge-field">
          <label>Subject</label>
          <select
            value={knowledgeSubject}
            onChange={onSubjectChange}
            disabled={!knowledgeGrade}
          >
            <option value="">Select Subject</option>
            {knowledgeGrade && gradeSubjects[knowledgeGrade].map(sub => (
              <option key={sub.value} value={sub.value}>
                {sub.label}
              </option>
            ))}
          </select>
        </div>

        <div className="knowledge-field">
          <label>Chapter</label>
          <input
            type="text"
            value={knowledgeChapter}
            onChange={onChapterChange}
            placeholder="e.g., 1 or lesson title"
          />
        </div>

        <div className="knowledge-field">
          <label>Notes</label>
          <textarea
            value={knowledgeText}
            onChange={onTextChange}
            placeholder="Paste or type lesson notes..."
            rows={4}
          />
        </div>

        <div className="knowledge-field">
          <label>Attach File</label>
          <input
            type="file"
            accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={onFileChange}
          />
          <div className="knowledge-hint">PDF or DOCX, max 25MB.</div>
        </div>

        {knowledgeError && <div className="knowledge-error">{knowledgeError}</div>}

        <button
          className="knowledge-submit-btn"
          onClick={handleKnowledgeSubmit}
          disabled={knowledgeSaving}
        >
          {knowledgeSaving
            ? "Saving..."
            : knowledgeEditingId
              ? "Save Changes"
              : "Add Knowledge"}
        </button>
        {knowledgeEditingId && (
          <button
            className="knowledge-cancel-btn"
            onClick={cancelEditKnowledge}
            disabled={knowledgeSaving}
          >
            Cancel Edit
          </button>
        )}
      </div>

      <div className="knowledge-list">
        <div className="knowledge-list-title">Uploaded Items</div>
        {knowledgeItems.length === 0 && <div className="knowledge-empty">No items yet</div>}
        {knowledgeItems.map(item => (
          <div className="knowledge-item" key={item._id || item.id}>
            <div className="knowledge-item-title">{item.grade} / {item.subject}</div>
            {item.chapter && <div className="knowledge-item-chapter">Chapter: {item.chapter}</div>}
            {item.text && (
              <div className="knowledge-item-text">
                Text: {item.text.slice(0, 120)}
                {item.text.length > 120 ? "..." : ""}
              </div>
            )}
            {item.fileName && <div className="knowledge-item-file">PDF: {item.fileName}</div>}
            <div className="knowledge-item-actions">
              <button onClick={() => startEditKnowledge(item)}>Edit</button>
              <button onClick={() => deleteKnowledge(item._id || item.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (inline) {
    return <div className="knowledge-page">{modal}</div>;
  }

  return (
    <div className="knowledge-modal-overlay" onClick={onClose}>
      <div onClick={e => e.stopPropagation()}>
        {modal}
      </div>
    </div>
  );
}
