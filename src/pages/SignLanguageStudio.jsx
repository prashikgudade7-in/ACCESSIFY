import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, CheckCircle2, ExternalLink, GraduationCap, Languages,
  PlayCircle, RotateCcw, Sparkles, Video
} from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STORAGE_KEY = 'accessify_sign_learning_progress_v1';

const TRACKS = {
  isl: {
    name: 'Indian Sign Language',
    short: 'ISL',
    description: 'Learn with resources published by the Indian Sign Language Research and Training Centre (ISLRTC), Government of India.',
    primaryUrl: 'https://divyangjan.depwd.gov.in/islrtc/',
    sourceName: 'Official ISL Dictionary and tutorials',
    lessons: [
      { id: 'isl-greetings', title: 'Greetings & communication', detail: 'Explore the official tutorial collection for greetings and everyday communication phrases.', category: 'Communication', duration: 'Beginner', url: 'https://divyangjan.depwd.gov.in/islrtc/' },
      { id: 'isl-people', title: 'People & relationships', detail: 'Study vocabulary for people, family and relationships using the official dictionary videos.', category: 'Everyday vocabulary', duration: 'Beginner', url: 'https://divyangjan.depwd.gov.in/islrtc/' },
      { id: 'isl-food', title: 'Food-related vocabulary', detail: 'Explore food terms and their corresponding ISL dictionary videos.', category: 'Everyday vocabulary', duration: 'Beginner', url: 'https://divyangjan.depwd.gov.in/islrtc/' },
      { id: 'isl-routines', title: 'Daily routines & everyday items', detail: 'Learn from the official daily-routine and everyday-item tutorial categories.', category: 'Daily life', duration: 'Beginner', url: 'https://divyangjan.depwd.gov.in/islrtc/' },
      { id: 'isl-alphabet', title: 'Alphabet & numbers', detail: 'Use ISLRTC awareness materials for alphabet and number learning. Follow the demonstrations rather than relying on text descriptions alone.', category: 'Foundations', duration: 'Beginner', url: 'https://islrtc.nic.in/document-category/awareness-material/' },
    ],
  },
  asl: {
    name: 'American Sign Language',
    short: 'ASL',
    description: 'Explore ASL learning materials from Gallaudet University’s ASL Connect and Lifeprint. ASL is a distinct language; it is not a universal version of sign language.',
    primaryUrl: 'https://aslconnect.gallaudet.edu/',
    sourceName: 'Gallaudet ASL Connect',
    lessons: [
      { id: 'asl-start', title: 'Getting started with ASL', detail: 'Begin with a structured introduction from Gallaudet University’s ASL learning programme.', category: 'Foundations', duration: 'Beginner', url: 'https://aslconnect.gallaudet.edu/' },
      { id: 'asl-lifeprint', title: 'Free ASL lessons', detail: 'Use the lesson library and video demonstrations from Lifeprint (ASL University).', category: 'Video lessons', duration: 'Beginner', url: 'https://www.lifeprint.com/' },
    ],
  },
};

const QUIZ = [
  { question: 'Which statement is correct?', choices: ['All sign languages are the same worldwide.', 'Sign languages are full languages with their own grammar.', 'Sign language is only fingerspelling.'], answer: 1, explain: 'Sign languages are complete natural languages with their own linguistic structures.' },
  { question: 'Why should you learn signs from trusted Deaf-led or official resources?', choices: ['Signs never vary by region.', 'A text description is always enough.', 'Demonstrations and context help you learn accurate usage.'], answer: 2, explain: 'A sign can depend on movement, handshape, location, facial expression and context.' },
  { question: 'What should you do if a sign differs between resources?', choices: ['Assume one community is wrong.', 'Check the region, meaning and source context.', 'Combine the movements into a new sign.'], answer: 1, explain: 'Regional and contextual variation exists. Check the source and intended meaning.' },
];

export function SignLanguageStudio() {
  useDocumentTitle('Sign Language Learning Studio', 'Explore trusted sign-language learning resources and track your progress.');
  const { recordToolUsage } = useAccessibility();
  const [track, setTrack] = useState('isl');
  const [completed, setCompleted] = useState({});
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    recordToolUsage('sign-language');
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        setCompleted(Object.fromEntries(
          Object.entries(saved).filter(([id, value]) =>
            Object.values(TRACKS).some((item) => item.lessons.some((lesson) => lesson.id === id)) &&
            typeof value === 'boolean'
          )
        ));
      }
    } catch {
      // Keep progress available for this session if storage is blocked.
    }
  }, [recordToolUsage]);

  const current = TRACKS[track];
  const doneCount = useMemo(() => current.lessons.filter((lesson) => completed[lesson.id]).length, [current, completed]);
  const score = QUIZ.reduce((total, item, index) => total + (answers[index] === item.answer ? 1 : 0), 0);

  const toggleLesson = (id) => {
    setCompleted((previous) => {
      const next = { ...previous, [id]: !previous[id] };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
      return next;
    });
  };

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <WorkspaceLayout title="Sign Language Studio">
      <div className="max-w-5xl space-y-7">
        <PageHeader
          title="Sign Language Learning Studio"
          description="A guided starting point for learning sign languages through trusted demonstrations. Choose a language, explore lessons and track what you have studied."
        />

        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="track-heading">
          <div className="flex items-center gap-3">
            <Languages className="w-6 h-6 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2 id="track-heading" className="font-semibold text-lg">Choose your learning track</h2>
              <p className="text-sm text-[var(--text-secondary)]">ISL and ASL are distinct languages. Choose the one relevant to the community you want to communicate with.</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {Object.entries(TRACKS).map(([key, value]) => (
              <button key={key} type="button" onClick={() => setTrack(key)} aria-pressed={track === key}
                className={`rounded-xl border p-4 text-left transition-colors ${track === key ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border-color)] hover:bg-[var(--bg-muted)]'}`}>
                <span className="text-xs font-bold tracking-wider text-[var(--accent)]">{value.short}</span>
                <span className="block mt-1 font-semibold">{value.name}</span>
                <span className="block mt-1 text-sm text-[var(--text-secondary)]">{key === 'isl' ? 'India' : 'United States and parts of Canada'}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl p-5 sm:p-6 text-white space-y-4" style={{ background: 'linear-gradient(120deg, #123B72, #2563EB)' }}>
          <div className="flex items-center gap-2 text-blue-100"><GraduationCap className="w-5 h-5" aria-hidden="true" /><span className="text-sm font-semibold">YOUR {current.short} LEARNING PATH</span></div>
          <h2 className="text-2xl font-bold">{current.name}</h2>
          <p className="max-w-3xl text-sm leading-relaxed text-blue-50">{current.description}</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="min-w-48 flex-1">
              <div className="flex justify-between text-xs mb-2"><span>Lesson progress</span><span>{doneCount} of {current.lessons.length} completed</span></div>
              <div className="h-2 rounded-full bg-white/25 overflow-hidden"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${(doneCount / current.lessons.length) * 100}%` }} /></div>
            </div>
            <a href={current.primaryUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-50">
              Open trusted resource <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="lessons-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 id="lessons-heading" className="text-xl font-bold">Learning modules</h2><p className="text-sm text-[var(--text-secondary)]">Open the source lesson, study its video demonstration, then mark it complete.</p></div>
            <span className="text-xs text-[var(--text-secondary)]">Progress is saved in this browser</span>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {current.lessons.map((lesson, index) => (
              <article key={lesson.id} className="surface-card rounded-2xl p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)]"><BookOpen className="w-5 h-5" aria-hidden="true" /></span>
                  {completed[lesson.id] && <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--success)]"><CheckCircle2 className="w-4 h-4" /> Completed</span>}
                </div>
                <div className="space-y-2 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">Module {index + 1} · {lesson.category}</p>
                  <h3 className="font-semibold text-lg">{lesson.title}</h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{lesson.detail}</p>
                  <span className="inline-block text-xs rounded-full bg-[var(--bg-muted)] px-2.5 py-1">{lesson.duration}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={lesson.url} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white hover:opacity-90">
                    <PlayCircle className="w-4 h-4" aria-hidden="true" /> Open lesson <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <Button variant="outline" size="sm" onClick={() => toggleLesson(lesson.id)}>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {completed[lesson.id] ? 'Mark incomplete' : 'Mark complete'}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5" aria-labelledby="knowledge-check-heading">
          <div className="flex items-center gap-3"><Sparkles className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" /><div><h2 id="knowledge-check-heading" className="font-semibold text-lg">Knowledge check</h2><p className="text-sm text-[var(--text-secondary)]">A short quiz about respectful and accurate sign-language learning.</p></div></div>
          {QUIZ.map((item, index) => (
            <fieldset key={item.question} className="space-y-3">
              <legend className="font-medium">{index + 1}. {item.question}</legend>
              <div className="grid gap-2">
                {item.choices.map((choice, choiceIndex) => (
                  <label key={choice} className="flex items-start gap-3 rounded-lg border border-[var(--border-color)] p-3 text-sm cursor-pointer hover:bg-[var(--bg-muted)]">
                    <input type="radio" name={`sign-quiz-${index}`} checked={answers[index] === choiceIndex} onChange={() => { setAnswers((prev) => ({ ...prev, [index]: choiceIndex })); setSubmitted(false); }} className="mt-0.5" />
                    <span>{choice}</span>
                  </label>
                ))}
              </div>
              {submitted && <p className="text-sm text-[var(--text-secondary)]">{item.explain}</p>}
            </fieldset>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setSubmitted(true)} disabled={Object.keys(answers).length !== QUIZ.length}>Check answers</Button>
            <Button variant="outline" onClick={resetQuiz}><RotateCcw className="w-4 h-4" /> Reset quiz</Button>
            {submitted && <p role="status" className="font-semibold text-sm">Your score: {score} / {QUIZ.length}</p>}
          </div>
        </section>

        <aside className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)] p-4 flex gap-3">
          <Video className="w-5 h-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <div className="text-sm space-y-1"><p className="font-semibold">Learn from Deaf signers and trusted sources</p><p className="text-[var(--text-secondary)]">This studio links to external demonstrations and does not invent or automatically translate signs. Sign languages have regional variation; facial expression, movement and context matter. Always follow the source language and community.</p></div>
        </aside>
      </div>
    </WorkspaceLayout>
  );
}
