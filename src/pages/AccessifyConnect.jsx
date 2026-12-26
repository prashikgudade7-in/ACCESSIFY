import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Copy, Languages, Mic, MicOff, MessageCircle, Send, Square, Trash2, Volume2, VolumeX } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
const PHRASES = ['Hello. How can I help you?','Please speak slowly and clearly.','I am deaf or hard of hearing. Please write your message.','I communicate using text. Please give me a moment.','I need assistance, please.','Could you show me the way?','Please contact my trusted person.','Thank you for your patience.'];
export function AccessifyConnect() {
  useDocumentTitle('ACCESSIFY CONNECT','A two-way speech and text communication workspace.');
  const { preferences } = useAccessibility();
  const [language,setLanguage]=useState(preferences.speechLanguage||'en-IN');
  const [draft,setDraft]=useState(''); const [display,setDisplay]=useState(''); const [heard,setHeard]=useState('');
  const [listening,setListening]=useState(false); const [speaking,setSpeaking]=useState(false); const [fontSize,setFontSize]=useState(30); const [error,setError]=useState('');
  const recognitionRef=useRef(null);
  const Recognition=typeof window!=='undefined'?(window.SpeechRecognition||window.webkitSpeechRecognition):null;
  useEffect(()=>()=>{ recognitionRef.current?.stop(); if('speechSynthesis' in window) window.speechSynthesis.cancel(); },[]);
  const startListening=()=>{
    if(!Recognition){setError('Speech recognition is unavailable in this browser. You can still type and display messages.');return;}
    recognitionRef.current?.stop(); const rec=new Recognition(); rec.lang=language; rec.continuous=true; rec.interimResults=true;
    rec.onresult=(event)=>{let value='';for(let i=0;i<event.results.length;i++) value+=event.results[i][0].transcript+(event.results[i].isFinal?' ':'');setHeard(value.trim());};
    rec.onerror=(event)=>{setError(event.error==='not-allowed'?'Microphone permission was denied. Check browser permissions.':`Speech recognition error: ${event.error}`);setListening(false);};
    rec.onend=()=>setListening(false); recognitionRef.current=rec;
    try{rec.start();setListening(true);setError('');}catch{setError('Could not start microphone recognition. Please try again.');}
  };
  const stopListening=()=>{recognitionRef.current?.stop();setListening(false);};
  const publish=()=>{if(!draft.trim())return;setDisplay(draft.trim());setDraft('');setError('');};
  const speak=()=>{if(!display.trim()||!('speechSynthesis' in window)){setError('Text-to-speech is unavailable.');return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(display);utterance.lang=language;utterance.rate=preferences.speechRate||1;utterance.onend=()=>setSpeaking(false);utterance.onerror=()=>setSpeaking(false);window.speechSynthesis.speak(utterance);setSpeaking(true);setError('');};
  const stopSpeaking=()=>{window.speechSynthesis?.cancel();setSpeaking(false);};
  const copy=async(value)=>{try{await navigator.clipboard.writeText(value);setError('Copied to clipboard.');}catch{setError('Clipboard access is unavailable. Select the text and copy it manually.');}};
  return <WorkspaceLayout title="ACCESSIFY CONNECT"><div className="max-w-6xl space-y-6">
    <PageHeader title="ACCESSIFY CONNECT" description="A face-to-face communication bridge: display what you type, listen to speech as text, and optionally speak displayed messages aloud." />
    <section className="surface-card rounded-2xl p-4 flex flex-wrap items-center gap-3"><Languages className="w-5 h-5 text-[var(--accent)]" aria-hidden="true"/><label htmlFor="connect-language" className="text-sm font-semibold">Speech language</label><select id="connect-language" value={language} onChange={e=>setLanguage(e.target.value)} className="min-h-11 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 text-sm"><option value="en-IN">English (India)</option><option value="en-US">English (US)</option><option value="hi-IN">Hindi</option><option value="mr-IN">Marathi</option></select><span className="text-xs text-[var(--text-secondary)]">This sets speech recognition and speech output language; it does not translate between languages.</span></section>
    {error&&<p role="status" className="rounded-xl border border-[var(--border-color)] p-3 text-sm">{error}</p>}
    <div className="grid lg:grid-cols-2 gap-5">
      <section className="surface-card rounded-2xl p-5 space-y-4" aria-labelledby="send-heading"><div className="flex items-center gap-3"><MessageCircle className="w-6 h-6 text-[var(--accent)]"/><div><h2 id="send-heading" className="text-lg font-semibold">My message</h2><p className="text-sm text-[var(--text-secondary)]">Type a message and publish it in large text.</p></div></div>
        <label htmlFor="connect-draft" className="sr-only">Type a message</label><textarea id="connect-draft" value={draft} onChange={e=>setDraft(e.target.value)} rows={4} maxLength={1200} placeholder="Type here..." className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 text-lg"/>
        <div className="flex flex-wrap gap-2"><Button onClick={publish} disabled={!draft.trim()}><Send className="w-4 h-4"/>Show message</Button><Button variant="outline" onClick={()=>setDraft('')} disabled={!draft}><Trash2 className="w-4 h-4"/>Clear draft</Button></div>
        <div className="rounded-xl bg-[var(--bg-muted)] p-5 min-h-36 flex items-center justify-center"><p className="text-center font-semibold break-words" style={{fontSize:`${fontSize}px`}} aria-live="polite">{display||'Your published message appears here.'}</p></div>
        <div className="flex flex-wrap items-center gap-2"><Button variant="outline" onClick={speak} disabled={!display}><Volume2 className="w-4 h-4"/>Speak</Button><Button variant="outline" onClick={stopSpeaking} disabled={!speaking}><VolumeX className="w-4 h-4"/>Stop voice</Button><Button variant="ghost" onClick={()=>copy(display)} disabled={!display}><Copy className="w-4 h-4"/>Copy</Button></div>
        <label className="block text-sm">Display text size: {fontSize}px<input aria-label="Display text size" type="range" min="20" max="52" step="2" value={fontSize} onChange={e=>setFontSize(Number(e.target.value))} className="w-full mt-2"/></label>
      </section>
      <section className="surface-card rounded-2xl p-5 space-y-4" aria-labelledby="listen-heading"><div className="flex items-center gap-3"><Mic className="w-6 h-6 text-[var(--accent)]"/><div><h2 id="listen-heading" className="text-lg font-semibold">Speech to text</h2><p className="text-sm text-[var(--text-secondary)]">With permission, show recognised nearby speech here.</p></div></div>
        <div className="rounded-xl bg-[var(--bg-muted)] p-5 min-h-64"><p className="text-xl sm:text-2xl leading-relaxed break-words" aria-live="polite" aria-atomic="true">{heard||'Recognised speech will appear here.'}</p></div>
        <div className="flex flex-wrap gap-2">{!listening?<Button onClick={startListening}><Mic className="w-4 h-4"/>Start listening</Button>:<Button variant="secondary" onClick={stopListening}><MicOff className="w-4 h-4"/>Stop listening</Button>}<Button variant="ghost" onClick={()=>setHeard('')} disabled={!heard}><Trash2 className="w-4 h-4"/>Clear transcript</Button><Button variant="outline" onClick={()=>copy(heard)} disabled={!heard}><Copy className="w-4 h-4"/>Copy transcript</Button></div>
        <p className="text-xs text-[var(--text-secondary)]">Microphone access begins only after you press Start listening. Recognition depends on browser support and may process audio using browser-vendor services. This page does not save transcripts.</p>
      </section>
    </div>
    <section className="surface-card rounded-2xl p-5 space-y-3" aria-labelledby="quick-heading"><h2 id="quick-heading" className="text-lg font-semibold">Quick communication phrases</h2><p className="text-sm text-[var(--text-secondary)]">Choose a phrase to place it in the message composer.</p><div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{PHRASES.map(phrase=><button key={phrase} type="button" onClick={()=>setDraft(phrase)} className="min-h-14 rounded-xl border border-[var(--border-color)] px-4 py-3 text-left text-sm font-medium hover:bg-[var(--bg-muted)] focus-visible:outline-offset-4">{phrase}</button>)}</div></section>
    <div className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"><ArrowDown className="w-4 h-4 shrink-0"/>For privacy, close this page when finished on a shared device. No translation, emergency dispatch, or automatic message sending is performed.</div>
  </div></WorkspaceLayout>;
}