'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LoaderCircle, Mic, Send, X } from 'lucide-react';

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

const crest = 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png';

const starters = [
  'What is The Primal Recalibration?',
  'How do I request a conversation?',
  'Are online conversations available?',
];

const welcomeMessage: ChatMessage = {
  id: 0,
  role: 'model',
  text: 'Hi. Welcome to The Primal Recalibration. What would you like to explore today?',
};

export function ChatbotWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [statusChecked, setStatusChecked] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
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
    let active = true;
    fetch('/api/chat', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('status');
        return response.json() as Promise<{ ready?: boolean }>;
      })
      .then((result) => {
        if (!active) return;
        setReady(result.ready === true);
        setOnlineNotice(result.ready ? '' : 'The AI receptionist is being connected. You can still request a conversation with John using Book.');
        setStatusChecked(true);
      })
      .catch(() => {
        if (!active) return;
        setReady(false);
        setOnlineNotice('The assistant is temporarily unavailable. Please use Book to contact John.');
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
    window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.removeEventListener('keydown', onKeyDown);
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
        text: 'The AI receptionist is not connected just yet. You can still reach John directly: use the Book button above to request a conversation, and John will follow up to confirm the details.',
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
          messages: nextMessages.slice(-12).map(({ role, text: messageText }) => ({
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
            ? 'The assistant is receiving a lot of requests right now. Please try again in a moment, or use Book to send John a conversation request.'
            : payload.error === 'MODEL_UNAVAILABLE'
              ? 'The assistant is updating its connection. Please try again shortly, or use Book to contact John.'
              : payload.error === 'NOT_CONFIGURED'
                ? 'The AI receptionist is being connected. Please use Book to send John a conversation request for now.'
                : 'I could not get a response just now. Please try again, or use Book to contact John directly.';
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
        text: 'I could not connect just now. Please check your connection and try again, or use Book to contact John directly.',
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

  return (
    <div className="primal-assistant">
      {open && (
        <section className="primal-assistant-panel" role="dialog" aria-label="Primal AI receptionist">
          <header className="pc-head">
            <div className="pc-avatar" aria-hidden="true">
              <img src={crest} alt="" />
            </div>
            <div className="pc-title">
              <b>Primal · The Primal Recalibration</b>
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

          <div className="pc-orb-row" aria-hidden="true">
            <div className="pc-orb"><img src={crest} alt="" /></div>
            <span>Tap the mic to talk, or type below</span>
          </div>

          <div className="pc-log" ref={logRef} aria-live="polite" aria-relevant="additions text">
            {messages.map((message) => (
              <div className={'pc-row ' + (message.role === 'user' ? 'pc-user' : 'pc-bot')} key={message.id}>
                {message.role === 'model' && (
                  <span className="pc-mini-avatar" aria-hidden="true"><img src={crest} alt="" /></span>
                )}
                <div className="pc-bubble">{message.text}</div>
              </div>
            ))}
            {busy && (
              <div className="pc-row pc-bot" role="status" aria-label="Primal is typing">
                <span className="pc-mini-avatar" aria-hidden="true"><img src={crest} alt="" /></span>
                <div className="pc-typing"><i /><i /><i /></div>
              </div>
            )}
            <div className="pc-log-end" />
          </div>

          {messages.length === 1 && (
            <div className="pc-chips" aria-label="Suggested questions">
              {starters.map((starter) => (
                <button className="pc-chip" key={starter} type="button" disabled={busy || !ready} onClick={() => void sendMessage(starter)}>
                  {starter}
                </button>
              ))}
            </div>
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
          <footer className="pc-foot">AI receptionist · Please don&apos;t share card or ID details.</footer>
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
          <svg className="pc-launcher-art" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle className="pc-mark-halo" cx="32" cy="32" r="25" />
            <g className="pc-mark-orbit">
              <ellipse cx="32" cy="32" rx="23" ry="9" />
              <path d="M9 32c4-12 15-20 23-20s19 8 23 20" />
            </g>
            <g className="pc-mark-orbit pc-mark-orbit-reverse">
              <ellipse cx="32" cy="32" rx="16" ry="25" />
            </g>
            <circle className="pc-mark-core" cx="32" cy="32" r="10" />
            <path className="pc-mark-core-line" d="M24 32h5l3-6 4 12 3-6h2" />
            <circle className="pc-mark-spark pc-mark-spark-one" cx="51" cy="17" r="2" />
            <circle className="pc-mark-spark pc-mark-spark-two" cx="13" cy="45" r="1.7" />
          </svg>
        </button>
      )}
    </div>
  );
}
