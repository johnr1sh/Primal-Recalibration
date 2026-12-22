'use client';

import { useState } from 'react';
import { Check, Copy, Printer, Share2 } from 'lucide-react';

export function ArticleActions({ title }: { title: string }) {
  const [feedback, setFeedback] = useState('');

  async function copyLink() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setFeedback('Link copied');
    } catch {
      window.prompt('Copy this article link:', url);
      setFeedback('Copy the link to share this article');
    }
  }

  async function shareArticle() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: 'Read this from Northline Coaching Studio.', url });
        setFeedback('Thanks for sharing');
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    await copyLink();
  }

  return (
    <div className="article-actions" aria-label="Article actions">
      <button type="button" onClick={shareArticle}><Share2 size={15} /> Share</button>
      <button type="button" onClick={copyLink}><Copy size={15} /> Copy link</button>
      <button type="button" onClick={() => window.print()}><Printer size={15} /> Print</button>
      {feedback && <span className="article-action-feedback" role="status"><Check size={13} /> {feedback}</span>}
    </div>
  );
}
