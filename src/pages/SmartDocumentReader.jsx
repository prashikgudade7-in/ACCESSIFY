import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { FileText, Upload, Search, ChevronLeft, ChevronRight, Volume2, Square, AlertCircle, ShieldCheck, Download } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { extractTextFromPdf } from '../services/documentParser';

export function SmartDocumentReader() {
  useDocumentTitle('Smart Document Reader', 'Read, search and listen to PDF and TXT documents.');
  const { preferences, recordToolUsage } = useAccessibility();
  const inputRef = useRef(null);
  const [name, setName] = useState('');
  const [pages, setPages] = useState([]);
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState('');
  const [fontSize, setFontSize] = useState(18);
  const [rate, setRate] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);
  const deferredQuery = useDeferredValue(query);
  const matches = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase();
    return term ? pages.flatMap((pageText, index) => pageText.toLowerCase().includes(term) ? [index] : []) : [];
  }, [pages, deferredQuery]);
  const text = pages[page] || '';
  const loadFile = async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    setLoading(true); setError(''); setStatus(''); window.speechSynthesis?.cancel();
    try {
      let next;
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) next = (await extractTextFromPdf(file)).pages;
      else if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) { const value = await file.text(); next = value.split(/\f/).length > 1 ? value.split(/\f/) : (value.match(/[\s\S]{1,5000}/g) || [value]); }
      else throw new Error('Please choose a PDF or plain-text TXT file.');
      if (!next.some((p) => p.trim())) throw new Error('No selectable text found. This may be a scanned PDF; OCR is not available in this version.');
      setPages(next); setPage(0); setName(file.name); setQuery(''); setStatus('Document loaded and processed locally in your browser.'); recordToolUsage('smart-document-reader');
    } catch (e) { setError(e.message || 'Unable to read this document.'); } finally { setLoading(false); event.target.value = ''; }
  };
  const speak = () => { if (!text.trim() || !('speechSynthesis' in window)) { setError('Text-to-speech is unavailable in this browser.'); return; } window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = preferences.speechLanguage || 'en-US'; u.rate = rate; window.speechSynthesis.speak(u); };
  const exportText = () => {
    if (!pages.length) return;
    const output = pages.map((pageText, index) => '--- Page ' + (index + 1) + ' ---\n\n' + pageText).join('\n\n');
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = (name.replace(/\.[^.]+$/, '') || 'document') + '-extracted.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Extracted text download started.');
  };
  const clear = () => { window.speechSynthesis?.cancel(); setPages([]); setPage(0); setName(''); setQuery(''); setError(''); setStatus(''); if (inputRef.current) inputRef.current.value = ''; };
  return <WorkspaceLayout title="Smart Document Reader"><div className="max-w-5xl space-y-6">
    <PageHeader title="Smart Document Reader" description="Open PDF and TXT documents, navigate extracted text, search pages and listen with adjustable speech." actions={<><input ref={inputRef} type="file" accept=".pdf,application/pdf,.txt,text/plain" onChange={loadFile} className="sr-only" /><Button onClick={() => inputRef.current?.click()} disabled={loading}><Upload className="w-4 h-4" /> {loading ? 'Loading…' : 'Open document'}</Button></>} />
    {error && <div role="alert" className="surface-card rounded-xl p-4 flex gap-3"><AlertCircle className="w-5 h-5 shrink-0" /><p className="text-sm">{error}</p></div>}{status && <p role="status" className="text-sm text-[var(--success)]">{status}</p>}
    {!pages.length ? <section className="surface-card rounded-2xl p-10 text-center space-y-3"><FileText className="w-12 h-12 mx-auto text-[var(--accent)]" /><h2 className="text-lg font-semibold">Choose a document to begin</h2><p className="text-sm text-[var(--text-secondary)]">Supports selectable-text PDFs and TXT files. Documents are processed locally.</p><Button onClick={() => inputRef.current?.click()} disabled={loading}><Upload className="w-4 h-4" /> Select PDF or TXT</Button></section> : <><section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><span className="font-semibold truncate">{name} · {pages.length} page(s)</span><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={exportText}><Download className="w-4 h-4" /> Export text</Button><Button variant="ghost" onClick={clear}>Close document</Button></div></div>
      <label className="relative block"><span className="sr-only">Search document</span><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" /><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search words in document…" className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] py-2.5 pl-9 pr-3 text-sm" /></label>
      {query.trim() && <div className="flex flex-wrap items-center gap-2 text-xs"><span className="text-[var(--text-secondary)]">{matches.length ? 'Matching pages:' : 'No matching pages found.'}</span>{matches.map((index) => <button key={index} type="button" onClick={() => setPage(index)} aria-current={page === index ? 'page' : undefined} className={`rounded-lg border px-2.5 py-1.5 font-semibold ${page === index ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--border-color)] hover:bg-[var(--bg-muted)]'}`}>Page {index + 1}</button>)}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-3"><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={page===0} onClick={()=>setPage(p=>p-1)}><ChevronLeft className="w-4 h-4" /> Previous</Button><span className="text-sm">Page {page+1} of {pages.length}</span><Button variant="outline" size="sm" disabled={page===pages.length-1} onClick={()=>setPage(p=>p+1)}>Next <ChevronRight className="w-4 h-4" /></Button></div><div className="flex gap-3 text-xs"><label>Text size <input aria-label="Text size" type="range" min="14" max="30" value={fontSize} onChange={e=>setFontSize(+e.target.value)} /></label><label>Speed <input aria-label="Speech speed" type="range" min="0.6" max="1.6" step="0.1" value={rate} onChange={e=>setRate(+e.target.value)} /></label></div></div></section>
      <section className="surface-card rounded-2xl p-5 sm:p-8 space-y-5"><div className="flex gap-2"><Button onClick={speak}><Volume2 className="w-4 h-4" /> Read this page</Button><Button variant="outline" onClick={()=>window.speechSynthesis?.cancel()}><Square className="w-4 h-4" /> Stop speech</Button></div><article aria-label={'Document page ' + (page+1)} className="min-h-72 whitespace-pre-wrap break-words leading-relaxed" style={{fontSize:fontSize+'px'}}>{text}</article></section></>}
    <aside className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)] p-4 flex gap-3"><ShieldCheck className="w-5 h-5 shrink-0 text-[var(--accent)]" /><div className="text-sm"><p className="font-semibold">Local processing and limitations</p><p className="text-[var(--text-secondary)]">PDF text is extracted in your browser. Scanned PDFs need OCR, which is not included. Complex layouts may affect reading order.</p></div></aside>
  </div></WorkspaceLayout>;
}