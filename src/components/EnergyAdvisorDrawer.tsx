import { useState, type FormEvent } from 'react';
import { X, Send } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface EnergyAdvisorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export function EnergyAdvisorDrawer({ isOpen, onClose }: EnergyAdvisorDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hello! Ask me about rooftop solar sizing, PM Surya Ghar subsidies, wind/hydro/biomass systems, or lowering your household electricity bill.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await apiFetch<{ answer: string }>('/api/assistant', {
        method: 'POST',
        body: JSON.stringify({
          question: trimmed,
          history: messages,
        }),
      });
      setMessages([...nextMessages, { role: 'assistant', text: res.answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Green Energy Advisor.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendQuestion(input);
  }

  const starterQuestions = [
    'How much PM Surya Ghar subsidy do I get for a 3 kW system?',
    'How can I cut a 350-unit monthly electricity bill?',
    'What is net metering in rooftop solar?',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Green Energy Advisor"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Green Energy Advisor</h2>
            <p className="text-xs text-slate-500">Guidance on solar, bills & conservation</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Close advisor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-emerald-800 text-white ml-8'
                  : 'bg-slate-100 text-slate-800 mr-6'
              }`}
            >
              {msg.text}
            </div>
          ))}

          {loading && (
            <div className="p-3.5 rounded-xl bg-slate-100 text-slate-600 text-sm mr-8">
              Checking renewable energy guidance...
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          {messages.length === 1 && (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-medium text-slate-500">Suggested questions</p>
              {starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="block w-full text-left text-xs text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg px-3 py-2 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about solar sizing, subsidies, or bills..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg disabled:opacity-50"
            aria-label="Send question"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
