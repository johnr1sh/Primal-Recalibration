'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, X, BookOpen } from 'lucide-react';
import { EntryGrid } from '@/components/entry-list';
import type { ContentListEntry } from '@/lib/content';

export function InsightsExplorer({ entries }: { entries: ContentListEntry[] }) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'title'>('newest');

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query), 250);
    return () => window.clearTimeout(timeout);
  }, [query]);

  const filtered = useMemo(() => {
    const term = debouncedQuery.trim().toLocaleLowerCase();
    const result = entries.filter((entry) =>
      !term || [entry.title, entry.summary || '', entry.body || '']
        .some((value) => value.toLocaleLowerCase().includes(term))
    );
    return result.sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title);
      const aDate = new Date(a.published_at || a.created_at).getTime();
      const bDate = new Date(b.published_at || b.created_at).getTime();
      return sort === 'newest' ? bDate - aDate : aDate - bDate;
    });
  }, [entries, debouncedQuery, sort]);

  return (
    <>
      <div className="insights-tools">
        <label className="insights-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reflections and topics…" aria-label="Search insights" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}
        </label>
        <label className="insights-sort"><span>Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option>
          </select>
        </label>
        <span className="insights-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'reflection' : 'reflections'}</span>
      </div>
      {filtered.length ? <EntryGrid entries={filtered} type="article" /> : (
        <div className="insights-empty"><BookOpen size={25} /><h3>No reflections found</h3><p>Try another word or clear your search to see all writing.</p><button type="button" onClick={() => setQuery('')}>Clear search</button></div>
      )}
    </>
  );
}
