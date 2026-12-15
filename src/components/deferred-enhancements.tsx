'use client';

import { lazy, Suspense, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const ExperienceLayer = lazy(() =>
  import('@/components/experience-layer').then((module) => ({ default: module.ExperienceLayer })),
);
const ChatbotWidget = lazy(() =>
  import('@/components/chatbot-widget').then((module) => ({ default: module.ChatbotWidget })),
);

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

/**
 * Non-critical motion and chat features are split into separate client chunks
 * and requested after the browser has had an opportunity to render the page.
 */
export function DeferredEnhancements() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      setReady(false);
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

  if (!ready || pathname.startsWith('/admin')) return null;

  return (
    <Suspense fallback={null}>
      <ExperienceLayer />
      <ChatbotWidget />
    </Suspense>
  );
}
