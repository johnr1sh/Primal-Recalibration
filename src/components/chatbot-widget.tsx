'use client';

import Link from 'next/link';
import Image from 'next/image';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LoaderCircle, Mic, Send, X } from 'lucide-react';
import { cleanDisplayText } from '@/lib/input';

type ChatRole = 'user' | 'model';
type ChatMessage = { id: number; role: ChatRole; text: string };

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: { transcript: string };
};
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

const assistantOrbit = '/assistant-orbit.gif';
const CHAT_MEMORY_KEY = 'northline-demo-chat-v1';
const MAX_SAVED_MESSAGES = 30;

function renderMessageText(value: string, onNavigate: () => void) {
  const pathPattern = /(\/contact#booking|\/coaching|\/about)/g;
  return cleanDisplayText(value).split(pathPattern).map((part, index) => {
    if (part === '/coaching') return <Link key={index} href="/coaching" onClick={onNavigate}>coaching page</Link>;
    if (part === '/about') return <Link key={index} href="/about" onClick={onNavigate}>about page</Link>;
    if (part === '/contact#booking') return <Link key={index} href="/contact#booking" onClick={onNavigate}>booking form</Link>;
    return part;
  });
}

const starters = [
  'What is this website demo?',
  'How do I request a conversation?',
  'Are online conversations available?',
];

const welcomeMessage: ChatMessage = {
  id: 0,
  role: 'model',
  text: 'Hi. Welcome to Northline Coaching Studio. What would you like to explore today?',
};

export function ChatbotWidget({ initialOpen = false }: { initialOpen?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(initialOpen);
  const [ready, setReady] = useState(false);
  const [statusChecked, setStatusChecked] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [memoryReady, setMemoryReady] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [inputNotice, setInputNotice] = useState('');
  const [onlineNotice, setOnlineNotice] = useState('');
  const messageCounter = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CHAT_MEMORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((item): item is ChatMessage =>
            item && typeof item.id === 'number' &&
            (item.role === 'user' || item.role === 'model') &&
            typeof item.text === 'string' && item.text.length > 0 && item.text.length <= 6000
          ).slice(-MAX_SAVED_MESSAGES);
          if (valid.length) {
            setMessages(valid);
            messageCounter.current = Math.max(0, ...valid.map((item) => item.id));
          }
        }
      }
    } catch {
      try { window.localStorage.removeItem(CHAT_MEMORY_KEY); } catch { /* Storage may be disabled. */ }
    } finally {
      setMemoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!memoryReady) return;
    try {
      window.localStorage.setItem(CHAT_MEMORY_KEY, JSON.stringify(messages.slice(-MAX_SAVED_MESSAGES)));
    } catch {
      setInputNotice('This browser could not save chat history. You can still continue the conversation while this page is open.');
    }
  }, [messages, memoryReady]);

  useEffect(() => {
    let active = true;
    fetch('/api/chat', { method: 'GET' })
      .then(async (response) => {
        if (!response.ok) throw new Error('status');
        return response.json() as Promise<{ ready?: boolean }>;
      })
      .then((result) => {
        if (!active) return;
        setReady(result.ready === true);
        setOnlineNotice(result.ready ? '' : 'The website assistant is being connected. You can still send an enquiry using the contact form.');
        setStatusChecked(true);
      })
      .catch(() => {
        if (!active) return;
        setReady(false);
        setOnlineNotice('The assistant is temporarily unavailable. Please use the contact form to send an enquiry.');
        setStatusChecked(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (window.matchMedia('(pointer: fine)').matches) {
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open && wasOpenRef.current) launcherRef.current?.focus();
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
  }, []);

  if (pathname.startsWith('/admin')) return null;

  function startNewChat() {
    const confirmed = window.confirm('Start a new conversation and clear the chat history saved in this browser?');
    if (!confirmed) return;
    try { window.localStorage.removeItem(CHAT_MEMORY_KEY); } catch { /* Storage may be disabled. */ }
    messageCounter.current = 0;
    setMessages([welcomeMessage]);
    setInput('');
    setInputNotice('');
  }

  async function sendMessage(value: string) {
    const text = value.trim();
    if (!text || busy || text.length > 600) return;
    setInput('');
    setInputNotice('');

    const nextMessage: ChatMessage = {
      id: ++messageCounter.current,
      role: 'user',
      text,
    };
    const nextMessages = [...messages, nextMessage];
    setMessages(nextMessages);

    if (!ready) {
      setMessages([...nextMessages, {
        id: ++messageCounter.current,
        role: 'model',
        text: 'The AI receptionist is not connected just yet. You can still reach Alex directly: use the Book button above to request a conversation, and Alex will follow up to confirm the details.',
      }]);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          messages: nextMessages.slice(-MAX_SAVED_MESSAGES).map(({ role, text: messageText }) => ({
            role,
            text: messageText,
          })),
        }),
      });

      const payload = await response.json() as { reply?: string; error?: string };
      if (!response.ok || !payload.reply) {
        const explanation = payload.error === 'RATE_LIMITED'
          ? 'There have been several requests in a short time. Please wait a moment and try again.'
          : payload.error === 'SERVICE_BUSY'
            ? 'The assistant is receiving a lot of requests right now. Please try again in a moment, or use Book to send Alex a conversation request.'
            : payload.error === 'MODEL_UNAVAILABLE'
              ? 'The assistant is updating its connection. Please try again shortly, or use Book to contact Alex.'
              : payload.error === 'NOT_CONFIGURED'
                ? 'The AI receptionist is being connected. Please use Book to send Alex a conversation request for now.'
                : 'I could not get a response just now. Please try again, or use Book to contact Alex directly.';
        setMessages([...nextMessages, {
          id: ++messageCounter.current,
          role: 'model',
          text: explanation,
        }]);
      } else {
        setMessages([...nextMessages, {
          id: ++messageCounter.current,
          role: 'model',
          text: payload.reply,
        }]);
      }
    } catch {
      setMessages([...nextMessages, {
        id: ++messageCounter.current,
        role: 'model',
        text: 'I could not connect just now. Please check your connection and try again, or use Book to contact Alex directly.',
      }]);
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function toggleVoiceInput() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const browserWindow = window as SpeechWindow;
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setInputNotice('Voice input is not available in this browser. You can type your message instead.');
      return;
    }

    try {
      const recognition = new Recognition();
      recognition.lang = 'en-AU';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        const finalText: string[] = [];
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          if (event.results[index].isFinal) {
            finalText.push(event.results[index][0].transcript.trim());
          }
        }
        if (finalText.length) {
          setInput((current) => [current, finalText.join(' ')].filter(Boolean).join(' ').slice(0, 600));
        }
      };
      recognition.onerror = (event) => {
        setInputNotice(event.error === 'not-allowed'
          ? 'Microphone permission was not granted. You can type your message instead.'
          : 'Voice input stopped. You can continue by typing.');
        setListening(false);
      };
      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };
      recognitionRef.current = recognition;
      setInputNotice('Listening… speak clearly, then tap the microphone to stop.');
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setInputNotice('The microphone could not start. You can type your message instead.');
    }
  }

  const hasConversation = messages.some((message) => message.role === 'user') || busy;

  return (
    <div className={`primal-assistant${open ? ' is-open' : ''}`}>
      {open && (
        <section className="primal-assistant-panel" role="dialog" aria-modal="true" aria-label="Northline website assistant">
          <header className="pc-head">
            <img className="pc-avatar-art" src={assistantOrbit} alt="" aria-hidden="true" />
            <div className="pc-title">
              <b>Northline · Site assistant</b>
              <small>
                <span className={ready ? 'pc-dot' : 'pc-dot pc-dot-off'} />
                {statusChecked ? (ready ? 'AI assistant available' : 'Assistant temporarily offline') : 'Connecting…'}
              </small>
            </div>
            <Link className="pc-book" href="/contact#booking" onClick={() => setOpen(false)}>Book</Link>
            <button className="pc-close" id="pc-close" type="button" aria-label="Close chat" onClick={() => setOpen(false)}>
              <X size={20} strokeWidth={1.8} />
            </button>
          </header>

          <div className={`pc-conversation ${hasConversation ? 'pc-conversation-active' : 'pc-conversation-welcome'}`}>
              <div className={`pc-log${!hasConversation ? ' pc-log-welcome' : ''}`} ref={logRef} aria-live="polite" aria-relevant="additions text">
            {messages.map((message) => (
              <div className={'pc-row ' + (message.role === 'user' ? 'pc-user' : 'pc-bot') + (message.id === 0 && message.role === 'model' ? ' pc-first-assistant-row' : '')} key={message.id}>
                {message.role === 'model' && (
                  <img className={`pc-mini-avatar${message.id === 0 ? ' pc-brand-avatar' : ''}`} src={assistantOrbit} alt="" aria-hidden="true" />
                )}
                <div className="pc-bubble">{renderMessageText(message.text, () => setOpen(false))}</div>
              </div>
            ))}
            {busy && (
              <div className="pc-row pc-bot" role="status" aria-label="Assistant is typing">
                <img className="pc-mini-avatar" src={assistantOrbit} alt="" aria-hidden="true" />
                <div className="pc-typing"><i /><i /><i /></div>
              </div>
            )}
              <div className="pc-log-end" />
            </div>
          </div>

          {!hasConversation && (
            <>
              <div className="pc-chips" aria-label="Suggested questions">
                {starters.map((starter) => (
                  <button className="pc-chip" key={starter} type="button" disabled={busy || !ready} onClick={() => void sendMessage(starter)}>
                    {starter}
                  </button>
                ))}
              </div>
            </>
          )}

          {(inputNotice || onlineNotice) && (
            <p className="pc-notice" role="status">{inputNotice || onlineNotice}</p>
          )}

          <form className="pc-form" onSubmit={submit}>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value.slice(0, 600))}
              maxLength={600}
              placeholder="Type your message…"
              autoComplete="off"
              aria-label="Your message"
              disabled={busy}
            />
            <button
              className={'pc-icon-button pc-mic ' + (listening ? 'pc-listening' : '')}
              type="button"
              onClick={toggleVoiceInput}
              disabled={busy}
              aria-label={listening ? 'Stop voice input' : 'Talk to the receptionist'}
              title={listening ? 'Stop voice input' : 'Talk to the receptionist'}
            >
              <Mic size={19} strokeWidth={2} />
            </button>
            <button className="pc-icon-button pc-send" type="submit" disabled={busy || !input.trim()} aria-label="Send message">
              {busy ? <LoaderCircle size={19} className="pc-spinner" /> : <Send size={19} strokeWidth={2.2} />}
            </button>
          </form>
          <footer className="pc-foot">Chat history is saved only in this browser. <button className="pc-clear-memory" type="button" onClick={startNewChat}>Clear chat</button><span className="pc-foot-safety">AI receptionist · Please don&apos;t share card or ID details.</span></footer>
        </section>
      )}

      {!open && (
        <button
          className="primal-assistant-launcher"
          type="button"
          ref={launcherRef}
          onClick={() => setOpen(true)}
          aria-label="Open AI receptionist"
          aria-expanded="false"
          title="Chat with us"
        >
          <Image className="pc-launcher-art" src={assistantOrbit} width={72} height={72} sizes="72px" alt="" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
