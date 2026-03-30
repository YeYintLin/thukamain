import React from "react";

export default function SearchHistorySidebar({ chats = [], loading, error, onSelect }) {
  const formatDate = value => {
    try {
      return new Date(value).toLocaleString();
    } catch {
      return "";
    }
  };

  return (
    <div className="history-sidebar">
      <h3>Previous chats</h3>
      <ul>
        {loading && <li>Loading...</li>}
        {!loading && error && <li>{error}</li>}
        {!loading && !error && chats.length === 0 && <li>No history yet</li>}
        {!loading && !error && chats.map(chat => {
          const firstUser = chat.messages?.find(m => m.role === "user");
          const preview = firstUser?.text || "Conversation";
          const when = chat.createdAt ? formatDate(chat.createdAt) : "";
          return (
            <li
              key={chat._id || preview}
              onClick={() => onSelect(chat)}
              title={preview}
            >
              <div className="history-title">{preview}</div>
              {when && <div className="history-date">{when}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

