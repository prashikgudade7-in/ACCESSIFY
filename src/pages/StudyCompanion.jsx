import { useEffect, useState } from 'react';
import { BookOpen, FileText, Headphones, Save, Trash2, Sparkles, AlertCircle, Download } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const KEY = 'accessify_study_companion_v1';

export function StudyCompanion() {
  useDocumentTitle('Accessible Study Companion', 'Read, listen to and organise study material in an accessible workspace.');
  const { preferences, recordToolUsage } = useAccessibility();
  const [title, setTitle] = useState('');
  const [material, setMaterial] = useState('');
  const [notes, setNotes] = useState('');
  const [fontSize, setFontSize] = useState(18);
  const [rate, setRate] = useState(1);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    recordToolUsage('study-companion');
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        setTitle(typeof saved.title === 'string' ? saved.title : '');
        setMaterial(typeof saved.material === 'string' ? saved.material : '');
        setNotes(typeof saved.notes === 'string' ? saved.notes : '');
      }
    } catch {
      setError('Previously saved study data could not be read. You can continue with a new workspace.');
    }
    return () => window.speechSynthesis?.cancel();
  }, [recordToolUsage]);

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ title, material, notes, updatedAt: new Date().toISOString() }));
      setStatus('Your study material and notes are saved in this browser.');
      setError('');
    } catch {
      setError('Could not save locally. Check your browser storage settings.');
    }
  };

  const speak = () => {
    if (!('speechSynthesis' in window)) {
      setError('Text-to-speech is not supported in this browser.');
      return;
    }
    if (!material.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(material);
    utterance.lang = preferences.speechLanguage || 'en-US';
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
    setError('');
  };

  const stop = () => window.speechSynthesis?.cancel();
  const exportWorkspace = () => {
    const content = [
      title.trim() || 'ACCESSIFY Study Workspace',
      '='.repeat(Math.min(60, (title.trim() || 'ACCESSIFY Study Workspace').length)),
      '',
      'STUDY MATERIAL',
      material,
      '',
      'PERSONAL NOTES',
      notes,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = (title.trim().replace(/[^a-z0-9-_]+/gi, '-') || 'accessify-study-workspace') + '.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Study workspace export started.');
  };
  const clear = () => {
    stop();
    setTitle('');
    setMaterial('');
    setNotes('');
    setStatus('');
    try { localStorage.removeItem(KEY); } catch { /* Ignore storage errors. */ }
  };

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
        setMaterial(await file.text());
        setTitle(file.name.replace(/\.txt$/i, ''));
        setStatus('Text file loaded locally.');
      } else {
        setError('For PDFs, use the Smart Document Reader / Read Aloud PDF upload. This import currently supports TXT files.');
      }
    } catch {
      setError('Could not read this file.');
    } finally {
      event.target.value = '';
    }
  };

  const words = material.trim() ? material.trim().split(/\s+/).length : 0;

  return (
    <WorkspaceLayout title="Study Companion">
      <div className="max-w-5xl space-y-6">
        <PageHeader title="Accessible Study Companion" description="Bring your study material into one calm workspace. Adjust the reading display, listen to your material and keep personal notes." />
        {error && <div role="alert" className="surface-card rounded-xl p-4 flex gap-3"><AlertCircle className="w-5 h-5 shrink-0 text-[var(--warning)]" /><p className="text-sm">{error}</p></div>}
        {status && <p role="status" className="text-sm text-[var(--success)]">{status}</p>}

        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3"><BookOpen className="w-6 h-6 text-[var(--accent)]" /><div><h2 className="font-semibold text-lg">Study material</h2><p className="text-sm text-[var(--text-secondary)]">Paste text or import a plain-text file. Your content stays in this browser unless you choose to share it.</p></div></div>
          <label htmlFor="study-title" className="block text-sm font-medium">Material title</label>
          <input id="study-title" value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Biology — Chapter 3" className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" />
          <label htmlFor="study-material" className="block text-sm font-medium">Your material</label>
          <textarea id="study-material" value={material} onChange={e=>setMaterial(e.target.value)} rows={13} placeholder="Paste your notes, textbook extract or study material here..." style={{fontSize:fontSize+'px', lineHeight:1.75}} className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4" />
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]"><span>{words} words · {material.length} characters</span><label className="inline-flex items-center gap-2 cursor-pointer"><FileText className="w-4 h-4" /> Import TXT<input type="file" accept=".txt,text/plain" onChange={importFile} className="sr-only" /></label></div>
          <div className="grid sm:grid-cols-2 gap-4 border-t border-[var(--border-color)] pt-4">
            <div><label htmlFor="study-font" className="block text-sm font-medium mb-2">Reading text size: {fontSize}px</label><input id="study-font" type="range" min="16" max="30" value={fontSize} onChange={e=>setFontSize(Number(e.target.value))} className="w-full" /></div>
            <div><label htmlFor="study-rate" className="block text-sm font-medium mb-2">Speech speed: {rate.toFixed(1)}x</label><input id="study-rate" type="range" min="0.6" max="1.5" step="0.1" value={rate} onChange={e=>setRate(Number(e.target.value))} className="w-full" /></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={speak} disabled={!material.trim()}><Headphones className="w-4 h-4" /> Read aloud</Button>
            <Button variant="outline" onClick={stop}>Stop audio</Button>
            <Button variant="outline" onClick={save}><Save className="w-4 h-4" /> Save study workspace</Button>
            <Button variant="outline" onClick={exportWorkspace} disabled={!material.trim() && !notes.trim()}><Download className="w-4 h-4" /> Export study pack</Button>
            <Button variant="ghost" onClick={clear}><Trash2 className="w-4 h-4" /> Clear</Button>
          </div>
        </section>

        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-3"><FileText className="w-5 h-5 text-[var(--accent)]" /><h2 className="font-semibold text-lg">My study notes</h2></div>
          <label htmlFor="study-notes" className="sr-only">Personal study notes</label>
          <textarea id="study-notes" value={notes} onChange={e=>setNotes(e.target.value)} rows={6} placeholder="Write your own summaries, questions and revision notes..." className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4" />
          <p className="text-xs text-[var(--text-secondary)]">Notes are stored locally when you select Save study workspace.</p>
        </section>

        <aside className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)] p-4 flex gap-3"><Sparkles className="w-5 h-5 shrink-0 text-[var(--accent)]" /><div className="text-sm"><p className="font-semibold">AI study help — coming when configured</p><p className="text-[var(--text-secondary)]">This version does not claim to generate AI summaries or explanations. The core reading, audio and note-taking tools work without an AI provider.</p></div></aside>
      </div>
    </WorkspaceLayout>
  );
}
