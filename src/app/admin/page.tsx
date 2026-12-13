"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { ArrowUpRight, CalendarDays, Clock3, Download, FileText, Gift, ImagePlus, Inbox, LogOut, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";

type Kind = "event" | "special" | "article";
type Entry = {
  id: string; entry_type: Kind; title: string; slug: string; summary: string | null;
  body: string | null; image_url: string | null; location: string | null;
  starts_at: string | null; ends_at: string | null; published: boolean; created_at: string;
};
type Enquiry = {
  id: string; name: string; email: string; phone: string | null; message: string;
  status: "new" | "in_progress" | "closed"; created_at: string;
};
const names: Record<Kind, string> = { event: "Events", special: "Specials", article: "Insights" };
const blank = () => ({ title: "", summary: "", body: "", location: "", starts_at: "", ends_at: "", published: true });
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function toBrisbaneDateTimeInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Brisbane",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value || "";
  return part("year") + "-" + part("month") + "-" + part("day") + "T" + part("hour") + ":" + part("minute");
}
function brisbaneDateTimeToIso(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new Error("Please enter a valid Queensland date and time.");
  const [, year, month, day, hour, minute] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour) - 10, Number(minute))).toISOString();
}
function getMessageField(message: string, label: string) {
  return message.split(/\r?\n/).find(line => line.startsWith(label))?.slice(label.length).trim() || "";
}
function getBookingTopic(message: string) {
  return message.match(/What they would like to discuss:\s*([\s\S]*)$/i)?.[1]?.trim() || "";
}
function isBookingRequest(message: string) {
  return message.startsWith("BOOKING REQUEST");
}

export default function AdminPage() {
  const [session, setSession] = useState(false);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const [kind, setKind] = useState<Kind>("event");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [showEnquiries, setShowEnquiries] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(blank());
  const [image, setImage] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "published" | "draft">("all");
  const [messageFilter, setMessageFilter] = useState<"all" | Enquiry["status"]>("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);

  const verify = useCallback(async () => {
    if (!supabaseBrowser) { setAuthorized(false); setChecking(false); return; }
    const { data } = await supabaseBrowser.auth.getSession();
    if (!data.session) { setSession(false); setAuthorized(null); setChecking(false); return; }
    setSession(true);
    const { data: allowed, error: accessError } = await supabaseBrowser.rpc("is_site_admin");
    setAuthorized(!accessError && allowed === true);
    setChecking(false);
  }, []);

  const loadEntries = useCallback(async () => {
    if (!supabaseBrowser || !authorized || showEnquiries) return;
    const { data, error: loadError } = await supabaseBrowser.from("content_entries")
      .select("id,entry_type,title,slug,summary,body,image_url,location,starts_at,ends_at,published,created_at")
      .eq("entry_type", kind).order("created_at", { ascending: false });
    if (loadError) setError(loadError.message);
    else setEntries((data || []) as Entry[]);
  }, [authorized, kind, showEnquiries]);

  const loadEnquiries = useCallback(async () => {
    if (!supabaseBrowser || !authorized || !showEnquiries) return;
    const { data, error: loadError } = await supabaseBrowser.from("contact_enquiries")
      .select("*").order("created_at", { ascending: false });
    if (loadError) setError(loadError.message);
    else setEnquiries((data || []) as Enquiry[]);
  }, [authorized, showEnquiries]);

  useEffect(() => {
    void verify();
    if (!supabaseBrowser) return;
    const { data: { subscription } } = supabaseBrowser.auth.onAuthStateChange(() => { void verify(); });
    return () => subscription.unsubscribe();
  }, [verify]);
  useEffect(() => { void loadEntries(); }, [loadEntries]);
  useEffect(() => { void loadEnquiries(); }, [loadEnquiries]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabaseBrowser) return;
    const values = new FormData(event.currentTarget);
    setBusy(true); setError("");
    const { error: signInError } = await supabaseBrowser.auth.signInWithPassword({
      email: String(values.get("email")), password: String(values.get("password"))
    });
    setBusy(false);
    if (signInError) { setError("That email and password did not match. Please try again."); return; }
    await verify();
  }

  function startNew() {
    setEditing(null); setForm(blank()); setImage(null); setError(""); setNotice(""); setEditorOpen(true);
  }

  function startEdit(entry: Entry) {
    setForm({
      title: entry.title, summary: entry.summary || "", body: entry.body || "",
      location: entry.location || "", starts_at: toBrisbaneDateTimeInput(entry.starts_at),
      ends_at: toBrisbaneDateTimeInput(entry.ends_at), published: entry.published
    });
    setEditing(entry.id); setImage(null); setError(""); setNotice(""); setEditorOpen(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabaseBrowser) return;
    setBusy(true); setError(""); setNotice("");
    try {
      let imageUrl: string | null = null;
      if (image) {
        if (image.size > 5 * 1024 * 1024) throw new Error("Please choose an image smaller than 5 MB.");
        const ext = image.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = kind + "/" + crypto.randomUUID() + "." + ext;
        const { error: uploadError } = await supabaseBrowser.storage.from("site-media").upload(path, image, { upsert: false });
        if (uploadError) throw uploadError;
        imageUrl = supabaseBrowser.storage.from("site-media").getPublicUrl(path).data.publicUrl;
      }
      const slug = slugify(form.title);
      const startsAt = kind === "event" && form.starts_at ? brisbaneDateTimeToIso(form.starts_at) : null;
      const endsAt = kind === "event" && form.ends_at ? brisbaneDateTimeToIso(form.ends_at) : null;
      if (startsAt && endsAt && Date.parse(endsAt) < Date.parse(startsAt)) {
        throw new Error("The finish time must be after the start time.");
      }
      const payload = {
        entry_type: kind, title: form.title.trim(), slug,
        summary: form.summary.trim() || null, body: form.body.trim() || null,
        ...(imageUrl ? { image_url: imageUrl } : {}),
        location: kind === "event" ? form.location.trim() || null : null,
        starts_at: startsAt,
        ends_at: endsAt,
        published: form.published,
        published_at: form.published ? new Date().toISOString() : null
      };
      const result = editing
        ? await supabaseBrowser.from("content_entries").update(payload).eq("id", editing)
        : await supabaseBrowser.from("content_entries").insert(payload);
      if (result.error) throw result.error;
      setNotice(form.published ? "Saved. This is now visible on the website." : "Saved as a draft. It is not visible to visitors yet.");
      setEditorOpen(false); setEditing(null); setForm(blank()); setImage(null);
      await loadEntries();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not save this item. Please try again.");
    } finally { setBusy(false); }
  }

  async function removeEntry(id: string) {
    if (!supabaseBrowser || !window.confirm("Delete this item? This cannot be undone.")) return;
    const { error: deleteError } = await supabaseBrowser.from("content_entries").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else { setNotice("Item deleted."); await loadEntries(); }
  }

  async function updateEnquiry(id: string, status: Enquiry["status"]) {
    if (!supabaseBrowser) return;
    setError("");
    try {
      const { error: updateError } = await supabaseBrowser.from("contact_enquiries").update({ status }).eq("id", id);
      if (updateError) throw updateError;
      setNotice("Message status updated.");
      await loadEnquiries();
    } catch {
      setError("We could not update this message. Please try again.");
    }
  }

  function exportEnquiries() {
    const columns: (keyof Enquiry)[] = ["name", "email", "phone", "message", "status", "created_at"];
    const escapeCell = (value: unknown) => '"' + String(value ?? "").replace(/"/g, '""') + '"';
    const csv = [columns.join(","), ...filteredEnquiries.map(item => columns.map(column => escapeCell(item[column])).join(","))].join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "primal-recalibration-enquiries-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${filteredEnquiries.length} message(s).`);
  }

  async function signOut() {
    if (!supabaseBrowser) return;
    setError("");
    const { error: signOutError } = await supabaseBrowser.auth.signOut();
    if (signOutError) setError("You could not be signed out. Please try again.");
    else { setSession(false); setAuthorized(null); }
  }

  const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
  const filteredEntries = entries.filter((entry) => {
    const matchesSearch = !normalizedSearch || [entry.title, entry.slug, entry.summary || "", entry.body || ""]
      .some((value) => value.toLocaleLowerCase().includes(normalizedSearch));
    const matchesVisibility = visibilityFilter === "all" ||
      (visibilityFilter === "published" ? entry.published : !entry.published);
    return matchesSearch && matchesVisibility;
  });
  const filteredEnquiries = enquiries.filter((item) => {
    const matchesSearch = !normalizedSearch || [item.name, item.email, item.phone || "", item.message]
      .some((value) => value.toLocaleLowerCase().includes(normalizedSearch));
    return matchesSearch && (messageFilter === "all" || item.status === messageFilter);
  });

  if (checking) return <main className="admin-screen"><div className="admin-loading">Getting things ready…</div></main>;
  if (!supabaseBrowser) return <main className="admin-screen"><div className="admin-login"><h1>Admin setup needed</h1><p>The website connection is not configured yet. Please contact the person who built the website.</p></div></main>;
  if (!session) return <main className="admin-screen"><form className="admin-login" onSubmit={signIn}>
    <span className="eyebrow">THE PRIMAL RECALIBRATION</span><h1>Welcome back</h1><p>Sign in to update your website.</p>
    <label>Email address<input name="email" type="email" autoComplete="username" required /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p className="admin-error">{error}</p>}
    <button type="submit" className="button button-dark" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowUpRight size={15} /></button>
  </form></main>;
  if (!authorized) return <main className="admin-screen"><div className="admin-login"><h1>Admin access needed</h1><p>This account is signed in, but it does not have permission to manage this website. Please contact your website administrator.</p><button className="button button-outline" onClick={signOut}><LogOut size={15} /> Sign out</button></div></main>;

  return <main className="admin-screen admin-dashboard">
    <header className="admin-heading"><div><span className="eyebrow">THE PRIMAL RECALIBRATION</span><h1>Your website</h1><p>Update your events, offers and articles here. No technical knowledge needed.</p></div><button className="button button-outline" onClick={signOut}><LogOut size={15} /> Sign out</button></header>
    <section className="admin-help"><b>What would you like to update?</b><span>Choose a section below, then add or edit an item. Your changes appear on the website when published.</span></section>
    <nav className="admin-toolbar"><div className="admin-tabs">
      {(["event", "special", "article"] as Kind[]).map(item => <button key={item} className={!showEnquiries && kind === item ? "active" : ""} onClick={() => { setKind(item); setShowEnquiries(false); setEditorOpen(false); setError(""); setNotice(""); setSearchTerm(""); setVisibilityFilter("all"); }}>
        {item === "event" ? <CalendarDays size={16} /> : item === "special" ? <Gift size={16} /> : <FileText size={16} />} {names[item]}
      </button>)}
      <button className={showEnquiries ? "active" : ""} onClick={() => { setShowEnquiries(true); setEditorOpen(false); setError(""); setNotice(""); setSearchTerm(""); setMessageFilter("all"); }}><Inbox size={16} /> Messages</button>
    </div>
    {showEnquiries ? <button className="button button-outline" onClick={exportEnquiries} disabled={filteredEnquiries.length === 0}><Download size={16} /> Export CSV</button> : <button className="button button-dark" onClick={startNew}><Plus size={16} /> Add {kind === "event" ? "event" : kind === "special" ? "special" : "article"}</button>}
    </nav>
    {notice && <div className="admin-message" role="status">{notice}</div>}
    {error && <div className="admin-error" role="alert">{error}</div>}

    {editorOpen && !showEnquiries && <form className="admin-editor" onSubmit={save}>
      <div className="editor-heading"><div><span className="eyebrow">{editing ? "MAKE A CHANGE" : "ADD SOMETHING NEW"}</span><h2>{editing ? "Edit" : "Add"} {kind === "event" ? "event" : kind === "special" ? "special" : "article"}</h2></div><button type="button" className="icon-close" onClick={() => setEditorOpen(false)} aria-label="Close"><X size={20} /></button></div>
      <div className="admin-form-grid">
        <label className="span-two">What is the title?<input required maxLength={180} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder={kind === "event" ? "e.g. Men's Leadership Workshop" : kind === "special" ? "e.g. December Coaching Offer" : "e.g. Finding Your Direction"} /></label>
        <label className="span-two">A short introduction<textarea rows={3} maxLength={350} value={form.summary} onChange={e => setForm({ ...form, summary: e.target.value })} placeholder="A few sentences to introduce this item." /></label>
        <label className="span-two">More details <span className="optional">(optional)</span><textarea rows={6} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Add the full details here. You can leave this blank." /></label>
        <label className="span-two image-upload"><span>Add a photo <span className="optional">(optional, up to 5 MB)</span></span><span className="upload-box"><ImagePlus size={18} />{image ? image.name : "Choose photo from your device"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImage(e.target.files?.[0] || null)} /></span></label>
        {kind === "event" && <>
          <label>Date and time<input type="datetime-local" value={form.starts_at} onChange={e => setForm({ ...form, starts_at: e.target.value })} /><small className="admin-timezone-note">Queensland local time (AEST, UTC+10).</small></label>
          <label>Location<input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Where will it happen?" /></label>
          <label>Finish date and time <span className="optional">(optional)</span><input type="datetime-local" value={form.ends_at} onChange={e => setForm({ ...form, ends_at: e.target.value })} /><small className="admin-timezone-note">Queensland local time (AEST, UTC+10).</small></label>
        </>}
      </div>
      <label className="publish-toggle"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} /> Show this on the website</label>
      <div className="editor-actions"><button type="submit" className="button button-dark" disabled={busy}><Save size={16} /> {busy ? "Saving…" : "Save changes"}</button><button type="button" className="button button-outline" onClick={() => setEditorOpen(false)}>Cancel</button></div>
    </form>}

    <section className="admin-entry-list">
      <div className="admin-list-head"><div><span className="eyebrow">{showEnquiries ? "CONTACT FORM" : "YOUR CONTENT"}</span><h2>{showEnquiries ? "Messages from visitors" : names[kind]}</h2></div></div>
      <div className="admin-list-tools">
        <label className="admin-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder={showEnquiries ? "Search name, email or message" : "Search title or content"} aria-label={showEnquiries ? "Search messages" : "Search content"} />
          {searchTerm && <button type="button" onClick={() => setSearchTerm("")} aria-label="Clear search"><X size={15} /></button>}
        </label>
        {showEnquiries
          ? <select value={messageFilter} onChange={e => setMessageFilter(e.target.value as typeof messageFilter)} aria-label="Filter messages by status">
              <option value="all">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option>
            </select>
          : <select value={visibilityFilter} onChange={e => setVisibilityFilter(e.target.value as typeof visibilityFilter)} aria-label="Filter content by publication status">
              <option value="all">All content</option><option value="published">Published</option><option value="draft">Drafts</option>
            </select>}
        <span className="admin-result-count">{showEnquiries ? filteredEnquiries.length : filteredEntries.length} shown</span>
      </div>
      {showEnquiries
        ? (filteredEnquiries.length ? filteredEnquiries.map(item => {
          const booking = isBookingRequest(item.message);
          const preferredDate = getMessageField(item.message, "Preferred date:");
          const preferredTime = getMessageField(item.message, "Preferred time:").replace(/\s*\(Queensland, Australia time\)\s*$/i, "");
          const preview = booking ? getBookingTopic(item.message) : item.message;
          return <article className={"admin-entry enquiry-row" + (booking ? " enquiry-booking-row" : "")} key={item.id}>
            <div className="admin-entry-info">
              <b>{item.name}</b>
              <small>{item.email}{item.phone ? " · " + item.phone : ""} · {new Date(item.created_at).toLocaleString("en-AU", { timeZone: "Australia/Brisbane" })}</small>
              <span className={"enquiry-type " + (booking ? "booking" : "general")}>{booking ? <CalendarDays size={13} /> : <Inbox size={13} />}{booking ? "Booking request" : "General enquiry"}</span>
              {booking && <div className="enquiry-booking-meta">
                {preferredDate && <span><CalendarDays size={13} />{preferredDate}</span>}
                {preferredTime && <span><Clock3 size={13} />{preferredTime} AEST</span>}
              </div>}
              <p className="enquiry-preview">{preview || "No additional details provided."}</p>
              <button type="button" className="enquiry-view-button" onClick={() => setSelectedEnquiry(item)}>Read full message <ArrowUpRight size={13} /></button>
            </div>
            <select aria-label={"Message status for " + item.name} value={item.status} onChange={e => updateEnquiry(item.id, e.target.value as Enquiry["status"])}>
              <option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option>
            </select>
          </article>;
        }) : <div className="admin-empty">{enquiries.length ? "No messages match your search or filter." : "No messages yet."}</div>)
        : (filteredEntries.length ? filteredEntries.map(entry => <article className="admin-entry" key={entry.id}><div className="admin-entry-thumb">{entry.image_url ? <img src={entry.image_url} alt="" /> : <span>{kind === "event" ? <CalendarDays size={18} /> : kind === "special" ? <Gift size={18} /> : <FileText size={18} />}</span>}</div><div className="admin-entry-info"><b>{entry.title}</b><small>{entry.published ? "Visible on website" : "Saved as draft"}</small><span className={entry.published ? "status-published" : "status-draft"}>{entry.published ? "Published" : "Draft"}</span></div><div className="admin-entry-actions"><button onClick={() => startEdit(entry)} aria-label={"Edit " + entry.title}><Pencil size={16} /></button><button onClick={() => removeEntry(entry.id)} aria-label={"Delete " + entry.title}><Trash2 size={16} /></button></div></article>) : <div className="admin-empty">{entries.length ? "No content matches your search or filter." : `There are no ${names[kind].toLowerCase()} yet. Select “Add ${kind === "event" ? "event" : kind === "special" ? "special" : "article"}” to create the first one.`}</div>)}
    </section>
    {selectedEnquiry && <div className="enquiry-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedEnquiry(null); }}>
      <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-modal-title">
        <header><div><span className="eyebrow">VISITOR MESSAGE</span><h2 id="enquiry-modal-title">{selectedEnquiry.name}</h2></div><button type="button" className="icon-close" onClick={() => setSelectedEnquiry(null)} aria-label="Close message"><X size={20} /></button></header>
        <div className="enquiry-modal-meta"><a href={"mailto:" + selectedEnquiry.email}>{selectedEnquiry.email}</a>{selectedEnquiry.phone && <a href={"tel:" + selectedEnquiry.phone}>{selectedEnquiry.phone}</a>}<span>{new Date(selectedEnquiry.created_at).toLocaleString("en-AU", { timeZone: "Australia/Brisbane" })}</span></div>
        <p className="enquiry-full-message">{selectedEnquiry.message}</p>
        <footer><a className="button button-dark" href={"mailto:" + selectedEnquiry.email}>Reply by email <ArrowUpRight size={15} /></a><button type="button" className="button button-outline" onClick={() => setSelectedEnquiry(null)}>Close</button></footer>
      </section>
    </div>}
  </main>;
}
