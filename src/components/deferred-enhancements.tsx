'use client';

import { lazy, Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

const ExperienceLayer = lazy(() =>
  import('@/components/experience-layer').then((module) => ({ default: module.ExperienceLayer })),
);
const ChatbotWidget = lazy(() =>
  import('@/components/chatbot-widget').then((module) => ({ default: module.ChatbotWidget })),
);

const crest = 'https://theprimalrecalibration.com.au/_assets/media/bca0429a65c6fed37f9e3ed2399af1d5.png';

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

/**
 * The decorative experience layer is deferred until the browser is idle.
 * The full chatbot bundle is loaded only after an explicit visitor click.
 */
export function DeferredEnhancements() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      setReady(false);
      setChatOpen(false);
      return;
    }

    let cancelled = false;
    let fallbackTimer = 0;
    let idleHandle: number | undefined;
    const idleWindow = window as IdleWindow;
    const activate = () => {
      if (!cancelled) setReady(true);
    };

    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(activate, { timeout: 1800 });
    } else {
      fallbackTimer = window.setTimeout(activate, 900);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== undefined) idleWindow.cancelIdleCallback?.(idleHandle);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, [pathname]);

  if (pathname.startsWith('/admin')) return null;

  return (
    <>
      {ready && (
        <Suspense fallback={null}>
          <ExperienceLayer />
        </Suspense>
      )}

      {chatOpen ? (
        <Suspense fallback={null}>
          <ChatbotWidget initialOpen />
        </Suspense>
      ) : (
        <div className="primal-assistant">
          <button
            className="primal-assistant-launcher"
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label="Open AI receptionist"
            aria-expanded="false"
            title="Chat with us"
          >
            <Image className="pc-launcher-art" src={crest} width={72} height={72} sizes="72px" alt="" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
