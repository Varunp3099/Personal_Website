import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Copy,
  Mail,
  MailOpen,
  Reply,
  Search,
  Trash2,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ContactMessage } from '../../types/portfolio';
import { useToast } from '../shared/Toast';

type InboxFilter = 'all' | 'unread' | 'read';

export const MessagesTab: React.FC = () => {
  const {
    data,
    unreadCount,
    toggleMessageRead,
    setMessageRead,
    markAllMessagesRead,
    deleteMessage,
  } = usePortfolio();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<InboxFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    data.messages[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredMessages = useMemo(() => {
    return data.messages.filter((msg) => {
      if (filter === 'unread' && msg.isRead) return false;
      if (filter === 'read' && !msg.isRead) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        msg.name.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q)
      );
    });
  }, [data.messages, filter, query]);

  const selectedMessage: ContactMessage | null =
    filteredMessages.find((m) => m.id === selectedId) ??
    filteredMessages[0] ??
    null;

  const handleSelect = (msg: ContactMessage) => {
    setSelectedId(msg.id);
    if (!msg.isRead) {
      setMessageRead(msg.id, true);
    }
  };

  const handleCopyEmail = async (msg: ContactMessage) => {
    try {
      await navigator.clipboard.writeText(msg.email);
      setCopiedId(msg.id);
      showToast('Sender email copied to clipboard.', 'info');
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('Failed to copy email.', 'error');
    }
  };

  const handleDelete = (id: string) => {
    deleteMessage(id);
    if (selectedId === id) {
      setSelectedId(null);
    }
    showToast('Message deleted from inbox.', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink-primary">
            Messages Inbox
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Every valid submission from the public Contact Form appears here with sender email,
            subject, timestamp, and read state.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => {
              markAllMessagesRead();
              showToast('All messages marked as read.', 'success');
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-lime-signal/40 bg-lime-signal/10 px-4 py-2.5 text-xs font-semibold text-lime-signal hover:bg-lime-signal/20"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read ({unreadCount})
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {([
            { id: 'all', label: `All (${data.messages.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'read', label: `Read (${data.messages.length - unreadCount})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                filter === tab.id
                  ? tab.id === 'unread'
                    ? 'border-lime-signal/60 bg-lime-signal/15 text-lime-signal'
                    : 'border-cyan-electric bg-cyan-electric/15 text-cyan-electric'
                  : 'border-line-subtle bg-elevated text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sender, email, subject..."
            className="admin-input py-2 pl-9 text-xs"
          />
        </div>
      </div>

      {data.messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-subtle bg-elevated/40 px-6 py-16 text-center">
          <Mail className="mx-auto h-10 w-10 text-ink-muted" />
          <h3 className="mt-4 font-heading text-lg font-semibold text-ink-primary">
            Your inbox is empty
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Submit a message using the Contact Form on the live portfolio page and it will appear
            here immediately.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Message List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filteredMessages.map((msg) => {
              const active = selectedMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => handleSelect(msg)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'border-cyan-electric/65 bg-elevated shadow-glow-cyan'
                      : 'border-line-subtle bg-elevated/60 hover:border-line-bright'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {!msg.isRead && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-lime-signal shadow-[0_0_8px_#B7F36B]" />
                      )}
                      <span className="truncate font-heading text-sm font-semibold text-ink-primary">
                        {msg.name}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        msg.isRead
                          ? 'bg-midnight text-ink-muted'
                          : 'bg-lime-signal/15 text-lime-signal'
                      }`}
                    >
                      {msg.isRead ? 'READ' : 'UNREAD'}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[11px] text-cyan-electric">
                    {msg.email}
                  </p>
                  <p className="mt-2 truncate text-xs font-medium text-ink-primary">
                    {msg.subject}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{msg.message}</p>
                  <p className="mt-2 font-mono text-[10px] text-ink-muted">
                    {new Date(msg.timestamp).toLocaleString()}
                  </p>
                </button>
              );
            })}

            {filteredMessages.length === 0 && (
              <div className="rounded-xl border border-dashed border-line-subtle py-8 text-center text-xs text-ink-muted">
                No messages match your filter.
              </div>
            )}
          </div>

          {/* Full Message Reader */}
          <div className="lg:col-span-7">
            {selectedMessage ? (
              <div className="rounded-2xl border border-line-subtle bg-elevated/85 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line-subtle pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                          selectedMessage.isRead
                            ? 'bg-midnight text-ink-muted'
                            : 'bg-lime-signal/15 text-lime-signal'
                        }`}
                      >
                        {selectedMessage.isRead ? 'READ' : 'UNREAD'}
                      </span>
                      <span className="font-mono text-xs text-ink-muted">
                        {new Date(selectedMessage.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-2xl font-bold text-ink-primary">
                      {selectedMessage.subject}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium text-ink-primary">
                        {selectedMessage.name}
                      </span>
                      <span className="text-ink-muted">&lt;{selectedMessage.email}&gt;</span>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(selectedMessage)}
                        className="inline-flex items-center gap-1 rounded-md border border-line-subtle bg-deep px-2 py-0.5 font-mono text-[10px] text-ink-secondary hover:border-cyan-electric/60 hover:text-cyan-electric"
                      >
                        {copiedId === selectedMessage.id ? (
                          <Check className="h-3 w-3 text-lime-signal" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Copy Email
                      </button>
                    </div>
                  </div>
                </div>

                {/* Message Body */}
                <div className="my-6 whitespace-pre-wrap rounded-xl border border-line-subtle bg-midnight/60 p-5 text-sm leading-relaxed text-ink-primary">
                  {selectedMessage.message}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${encodeURIComponent(
                      selectedMessage.email
                    )}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-electric px-5 py-2.5 text-sm font-semibold text-midnight hover:bg-cyan-electric/90"
                  >
                    <Reply className="h-4 w-4" />
                    Reply via Email
                  </a>

                  <button
                    type="button"
                    onClick={() => toggleMessageRead(selectedMessage.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-line-bright bg-deep px-4 py-2.5 text-xs font-semibold text-ink-primary hover:border-cyan-electric"
                  >
                    {selectedMessage.isRead ? (
                      <>
                        <Mail className="h-4 w-4 text-lime-signal" />
                        Mark as Unread
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-4 w-4 text-cyan-electric" />
                        Mark as Read
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(selectedMessage.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Message
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-line-subtle bg-midnight/40 text-sm text-ink-muted">
                Select a message to read
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
