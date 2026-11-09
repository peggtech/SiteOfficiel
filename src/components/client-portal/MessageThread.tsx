'use client';

import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, MessageCircle, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

type ConversationMessage = {
  id: string;
  sender_id: string;
  sender_role: 'client' | 'admin';
  body: string;
  created_at: string;
};

export function MessageThread({
  requestId,
  currentUserId,
  admin = false,
  viewportBounded = false,
}: {
  requestId: string;
  currentUserId: string;
  admin?: boolean;
  viewportBounded?: boolean;
}) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const messagesRef = useRef<HTMLDivElement>(null);
  const endpoint = admin ? '/api/admin/messages' : '/api/client-portal/messages';

  const loadMessages = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const response = await fetch(`${endpoint}?request_id=${encodeURIComponent(requestId)}`, { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'La conversation ne peut pas être chargée.');
      setMessages(result.messages ?? []);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'La conversation ne peut pas être chargée.');
    } finally {
      if (!quiet) setLoading(false);
    }
  }, [endpoint, requestId]);

  useEffect(() => {
    void loadMessages();
    const timer = window.setInterval(() => void loadMessages(true), 8000);
    return () => window.clearInterval(timer);
  }, [loadMessages]);

  useEffect(() => {
    const history = messagesRef.current;
    if (history) history.scrollTo({ top: history.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ request_id: requestId, body }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Le message n’a pas pu être envoyé.');
      setMessages((current) => current.some((item) => item.id === result.message.id) ? current : [...current, result.message]);
      setDraft('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Le message n’a pas pu être envoyé.');
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return <section className={`relative isolate flex min-h-0 flex-col overflow-hidden text-white ${viewportBounded ? 'h-full flex-1' : 'min-h-[540px]'}`}>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[#080a0b]" />
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#292b2c] px-2 py-3 sm:px-4 sm:py-4">
      <div className="flex min-w-0 items-center gap-3"><Image src="/assets/img/peggtech-client-symbol.png" alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-lg"/><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{admin ? 'Conversation' : 'PeggTech'}</h2><p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-white/45"><span className="h-1.5 w-1.5 rounded-full bg-[#c85716]"/>Privée · {messages.length} message{messages.length === 1 ? '' : 's'}</p></div></div>
      <button type="button" onClick={() => void loadMessages()} className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-white/45 transition hover:bg-[#151718] hover:text-[#dedede]" aria-label="Actualiser les messages"><RefreshCw size={14}/></button>
    </header>
    <div ref={messagesRef} className="relative min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-2 py-5 sm:px-5 sm:py-6" aria-live="polite">
      {!loading && messages.length > 0 && <div className="sticky top-0 z-10 mx-auto w-fit bg-[#080a0b] px-3 py-1 text-[10px] text-white/45">Vos échanges avec PeggTech</div>}
      {loading ? <div className="grid min-h-48 place-items-center"><Loader2 className="animate-spin text-[#c85716]"/></div> : messages.length ? messages.map((message) => {
        const own = message.sender_id === currentUserId;
        return <article key={message.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
          {!own && <Image src="/assets/img/peggtech-client-symbol.png" alt="PeggTech" width={28} height={28} className="mr-2 mt-5 h-7 w-7 shrink-0 self-end rounded-md"/>}
          <div className={`max-w-[88%] px-4 py-3 sm:max-w-[76%] ${own ? 'rounded-2xl rounded-br-sm bg-[#c85716] text-[#080a0b]' : 'rounded-2xl rounded-bl-sm border border-[#343738] bg-[#151718] text-white'}`}>
            <p className={`mb-1 text-[10px] font-medium ${own ? 'text-black/65' : 'text-[#dedede]'}`}>{own ? 'Vous' : message.sender_role === 'admin' ? 'PeggTech' : 'Client'}</p>
            <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p>
            <time className={`mt-2 flex items-center justify-end gap-1.5 text-[9px] ${own ? 'text-white/55' : 'text-white/40'}`}>{new Date(message.created_at).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}{own && <ShieldCheck size={11}/>}</time>
          </div>
        </article>;
      }) : <div className="mx-auto grid min-h-48 max-w-sm place-content-center text-center"><MessageCircle size={21} className="mx-auto text-[#c85716]"/><p className="mt-4 text-sm font-semibold">Commencez la conversation</p><p className="mt-2 text-sm leading-5 text-white/50">Écrivez directement à l’équipe PeggTech.</p></div>}
    </div>
    <form onSubmit={sendMessage} className="shrink-0 border-t border-[#292b2c] px-2 py-3 sm:px-4 sm:py-4">
      {error && <p role="alert" className="mb-2 border-l-2 border-red-400 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200">{error}</p>}
      <div className="flex items-end gap-2 border-b border-[#343738] pb-2 transition focus-within:border-[#c85716] sm:gap-3">
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onKeyDown} rows={1} maxLength={5000} placeholder="Écrivez votre message…" aria-label="Votre message" className="max-h-28 min-h-10 flex-1 resize-none self-center bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-white/40"/>
        <button type="submit" disabled={sending || !draft.trim()} className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#c85716] text-[#080a0b] transition-colors hover:bg-[#b0e334] disabled:cursor-not-allowed disabled:opacity-40" aria-label="Envoyer le message">{sending ? <Loader2 size={16} className="animate-spin"/> : <Send size={16}/>}</button>
      </div>
      <p className="mt-2 hidden px-2 text-[9px] text-white/35 sm:block">Entrée pour envoyer · Maj + Entrée pour aller à la ligne</p>
    </form>
  </section>;
}
