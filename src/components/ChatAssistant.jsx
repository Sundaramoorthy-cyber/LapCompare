import { useState } from 'react';
import { answerLaptopQuestion, STARTER_QUESTIONS } from '../utils/chatAssistant.js';

export function ChatAssistant({
  laptops,
  activeProfile,
  compareIds,
  onToggleCompare,
  hasTray,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! I am an automated assistant that answers from our local 36-laptop catalog using built-in rules (no AI API or internet required). Ask me anything in plain English!',
      recommendedIds: [],
    },
  ]);

  function sendQuestion(questionText) {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      recommendedIds: [],
    };

    const reply = answerLaptopQuestion(trimmed, laptops, activeProfile);
    const botMsg = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      recommendedIds: reply.recommendedIds || [],
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendQuestion(input);
  }

  const compareFull = compareIds.length >= 3;

  return (
    <div className={`chat-widget ${hasTray ? 'has-tray' : ''}`}>
      {isOpen && (
        <section
          className="chat-panel"
          role="dialog"
          aria-label="Automated laptop help assistant"
        >
          <div className="chat-header">
            <div>
              <h2 className="chat-title">Laptop Help Assistant</h2>
              <p className="chat-subtitle">
                Automated assistant · answers from local catalog rules
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsOpen(false)}
              aria-label="Close laptop help assistant"
            >
              Close
            </button>
          </div>

          <div className="chat-messages" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-bubble ${msg.sender === 'user' ? 'is-user' : 'is-bot'}`}
              >
                <p>{msg.text}</p>
                {msg.recommendedIds.length > 0 && (
                  <div className="chat-rec-actions">
                    {msg.recommendedIds.map((id) => {
                      const item = laptops.find((l) => l.id === id);
                      if (!item) return null;
                      const inCompare = compareIds.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          className={`btn ${inCompare ? 'btn-primary' : 'btn-secondary'} chat-rec-btn`}
                          disabled={!inCompare && compareFull}
                          onClick={() => onToggleCompare(id)}
                        >
                          {inCompare ? `In compare: ${item.name}` : `+ Compare ${item.name}`}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="chat-chips" aria-label="Suggested questions">
            {STARTER_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="chat-chip"
                onClick={() => sendQuestion(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <form className="chat-input-row" onSubmit={handleSubmit}>
            <label htmlFor="chat-question-input" className="sr-only">
              Ask a laptop question
            </label>
            <input
              id="chat-question-input"
              type="text"
              className="input-control"
              placeholder="Ask e.g. Best under ₹60,000?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Ask
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="btn btn-primary chat-launcher"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span>{isOpen ? 'Hide help' : 'Laptop Help'}</span>
      </button>
    </div>
  );
}
