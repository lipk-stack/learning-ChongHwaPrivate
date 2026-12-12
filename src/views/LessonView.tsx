import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Eye,
  Lightbulb,
  ListChecks,
  MessageCircleQuestion,
  NotebookPen,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { getLesson } from '../data/curriculum';
import { getGuide } from '../data/guides';
import { useApp } from '../state/AppContext';
import { TutorDock } from '../components/TutorDock';
import { accentStyle } from '../components/AppShell';
import { QuizRunner, shuffled, type QuizItem, type QuizResult } from '../components/QuizRunner';
import type { GuideExample, GuideSection, Lesson } from '../types';

const QUESTIONS_PER_CHECK = 5;

type Phase = 'learn' | 'practice' | 'result';

const phases: Array<{ id: Phase; label: string }> = [
  { id: 'learn', label: '学习' },
  { id: 'practice', label: '练习' },
  { id: 'result', label: '总结' },
];

/** What the Learn page shows: the lesson's guide, or the lesson's own fields when no guide exists yet. */
interface LessonContent {
  hook: string;
  sections: GuideSection[];
  examples: GuideExample[];
  terms: Array<[string, string, string?]>;
  mistakes: string[];
  summary: string[];
}

function lessonContent(lesson: Lesson): LessonContent {
  const guide = getGuide(lesson.id);
  if (guide) return guide;
  return {
    hook: lesson.summary,
    sections: [
      ...(lesson.story ? [{ heading: '故事引入', body: [lesson.story] }] : []),
      ...(lesson.keyPoints.length ? [{ heading: '理解重点', body: [], bullets: lesson.keyPoints }] : []),
    ],
    examples: lesson.workedExample ? [{ title: '例子 / Example', problem: lesson.workedExample, steps: [], answer: '' }] : [],
    terms: lesson.vocabulary.map((item) => [item.term, item.meaning, item.translation] as [string, string, string?]),
    mistakes: [],
    summary: [],
  };
}

function scrollToTop() {
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function LessonView() {
  const { selectedLessonId, progress, completeLesson, setRoute, openLesson, tutorOpen, setTutorOpen } = useApp();
  const match = getLesson(selectedLessonId);
  const [phase, setPhase] = useState<Phase>('learn');
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizRound, setQuizRound] = useState(0);

  // Every lesson opens on Learn.
  useEffect(() => {
    setPhase('learn');
    setQuizResult(null);
    setQuizRound(0);
  }, [selectedLessonId]);

  useEffect(scrollToTop, [phase]);

  // A fresh sample of up to five questions each time the check is (re)started.
  const quizItems = useMemo<QuizItem[]>(() => {
    if (!match) return [];
    return shuffled(match.lesson.checks).slice(0, QUESTIONS_PER_CHECK).map((check) => ({ ...check, choices: shuffled(check.choices) }));
    // quizRound forces a new sample on retry
  }, [match?.lesson.id, quizRound]);

  const nextLessonId = useMemo(() => {
    if (!match) return undefined;
    const lessons = match.subject.modules.flatMap((module) => module.lessons);
    const index = lessons.findIndex((lesson) => lesson.id === match.lesson.id);
    return lessons[index + 1]?.id;
  }, [match]);

  const content = useMemo(() => (match ? lessonContent(match.lesson) : null), [match]);

  if (!match || !content) {
    return (
      <div className="page empty-state">
        <CircleHelp aria-hidden="true" />
        <h1>找不到这节课</h1>
        <button className="button primary" type="button" onClick={() => setRoute('courses')}>回到课程</button>
      </div>
    );
  }

  const { subject, module, lesson } = match;
  const alreadyComplete = progress.completedLessonIds.includes(lesson.id);

  const startPractice = () => {
    setQuizResult(null);
    setPhase('practice');
  };

  const retry = () => {
    setQuizResult(null);
    setQuizRound((round) => round + 1);
    setPhase('practice');
  };

  const finishCheck = (result: QuizResult) => {
    setQuizResult(result);
    completeLesson(lesson.id, result.score, result.total, lesson.minutes);
    setPhase('result');
  };

  return (
    <div className="page lesson-page" style={accentStyle(subject)}>
      <header className="lesson-topline">
        <button className="back-link" type="button" onClick={() => setRoute('courses')}>
          <ArrowLeft aria-hidden="true" /> <span>{subject.name} · {module.title}</span>
        </button>
        <button className="button ghost small" type="button" aria-expanded={tutorOpen} onClick={() => setTutorOpen(!tutorOpen)}>
          <MessageCircleQuestion aria-hidden="true" /> 问老师
        </button>
      </header>

      <ol className="phase-steps" aria-label="本课步骤">
        {phases.map((item, index) => {
          const current = phases.findIndex((entry) => entry.id === phase);
          const state = index === current ? 'current' : index < current ? 'done' : '';
          return (
            <li key={item.id} className={state} aria-current={index === current ? 'step' : undefined}>
              <span className="phase-dot">{index < current ? <Check aria-hidden="true" /> : index + 1}</span>
              {item.label}
            </li>
          );
        })}
      </ol>

      {phase === 'learn' ? (
        <LearnPage
          key={lesson.id}
          lesson={lesson}
          subjectName={subject.name}
          content={content}
          questionCount={quizItems.length}
          alreadyComplete={alreadyComplete}
          onStart={startPractice}
        />
      ) : null}

      {phase === 'practice' ? (
        <section className="lesson-practice" aria-label="练习">
          <div className="practice-topline">
            <button className="back-link" type="button" onClick={() => setPhase('learn')}>
              <BookOpen aria-hidden="true" /> 回到课文
            </button>
            <span className="muted">{lesson.title}</span>
          </div>
          <QuizRunner items={quizItems} label={`掌握检查 · 本课共 ${lesson.checks.length} 题`} onFinish={finishCheck} />
        </section>
      ) : null}

      {phase === 'result' && quizResult ? (
        <LessonResult
          lesson={lesson}
          result={quizResult}
          questionCount={quizItems.length}
          mastery={progress.mastery[lesson.id] ?? 0}
          summary={content.summary.length ? content.summary : lesson.keyPoints}
          hasNext={Boolean(nextLessonId)}
          onRetry={retry}
          onNext={() => (nextLessonId ? openLesson(nextLessonId) : setRoute('courses'))}
          onCourses={() => setRoute('courses')}
          onReview={() => setPhase('learn')}
        />
      ) : null}

      {tutorOpen ? <TutorDock /> : null}
    </div>
  );
}

interface LearnPageProps {
  lesson: Lesson;
  subjectName: string;
  content: LessonContent;
  questionCount: number;
  alreadyComplete: boolean;
  onStart: () => void;
}

function LearnPage({ lesson, subjectName, content, questionCount, alreadyComplete, onStart }: LearnPageProps) {
  const articleRef = useRef<HTMLElement>(null);
  const [reading, setReading] = useState(0);

  useEffect(() => {
    const update = () => {
      const element = articleRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      setReading(scrollable <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / scrollable)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView?.({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const readingPercent = Math.round(reading * 100);

  return (
    <article className="lesson-article" ref={articleRef} aria-labelledby="lesson-title">
      <div className="reading-progress" role="progressbar" aria-label="阅读进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={readingPercent}>
        <span style={{ width: `${readingPercent}%` }} />
      </div>

      <header className="lesson-hero">
        <div className="chip-row">
          <span className="chip chip-accent">{subjectName}</span>
          <span className="chip"><Clock3 aria-hidden="true" /> {lesson.minutes} 分钟</span>
          <span className="chip"><NotebookPen aria-hidden="true" /> 课文 + {lesson.checks.length} 题</span>
          {alreadyComplete ? <span className="chip chip-success"><CheckCircle2 aria-hidden="true" /> 已掌握</span> : null}
        </div>
        <h1 id="lesson-title">{lesson.title}</h1>
        {lesson.subtitle ? <p className="lesson-subtitle">{lesson.subtitle}</p> : null}
        {alreadyComplete && questionCount > 0 ? (
          <button className="button secondary small" type="button" onClick={onStart}>
            已经学过，直接练习 <ArrowRight aria-hidden="true" />
          </button>
        ) : null}
      </header>

      <section className="hook-card" aria-label="课题引入">
        <p className="eyebrow"><Sparkles aria-hidden="true" /> 今天要弄懂</p>
        <p className="hook-text">{content.hook}</p>
        {lesson.objectives.length ? (
          <div className="objectives">
            <strong>学完这一课，你能够：</strong>
            <ul className="check-list">
              {lesson.objectives.map((objective, position) => <li key={position}><Check aria-hidden="true" /> {objective}</li>)}
            </ul>
          </div>
        ) : null}
      </section>

      {content.sections.length > 1 ? (
        <nav className="lesson-outline" aria-label="本课内容">
          <p className="eyebrow"><ListChecks aria-hidden="true" /> 本课内容</p>
          <ol>
            {content.sections.map((section, index) => (
              <li key={`${section.heading}-${index}`}>
                <button type="button" onClick={() => jumpTo(`lesson-section-${index}`)}>
                  <span className="outline-num">{index + 1}</span>{section.heading}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      {content.sections.map((section, index) => (
        <LessonSectionBlock key={`${section.heading}-${index}`} section={section} index={index} numbered={content.sections.length > 1} />
      ))}

      {lesson.activity === 'balance' ? <BalanceLab /> : null}

      {content.examples.length ? (
        <section className="lesson-block" aria-labelledby="lesson-examples">
          <h2 id="lesson-examples" className="block-title"><Lightbulb aria-hidden="true" /> 例题</h2>
          <div className="example-list">
            {content.examples.map((example, index) => <ExampleCard key={`${example.title}-${index}`} example={example} index={index} />)}
          </div>
        </section>
      ) : null}

      {content.terms.length ? (
        <section className="lesson-block" aria-labelledby="lesson-terms">
          <h2 id="lesson-terms" className="block-title"><BookOpen aria-hidden="true" /> 关键词</h2>
          <dl className="glossary">
            {content.terms.map(([term, meaning, translation], position) => (
              <div className="glossary-item" key={`${term}-${position}`}>
                <dt>{term}</dt>
                <dd>{meaning}</dd>
                {translation ? <dd className="translation">{translation}</dd> : null}
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {content.mistakes.length ? (
        <section className="lesson-block" aria-labelledby="lesson-mistakes">
          <h2 id="lesson-mistakes" className="block-title"><AlertTriangle aria-hidden="true" /> 常见错误</h2>
          <ul className="mistake-list">
            {content.mistakes.map((mistake, position) => <li key={position}>{mistake}</li>)}
          </ul>
        </section>
      ) : null}

      {content.summary.length ? (
        <section className="lesson-block summary-block" aria-labelledby="lesson-summary">
          <h2 id="lesson-summary" className="block-title"><Star aria-hidden="true" /> 本课小结</h2>
          <ul className="check-list">
            {content.summary.map((point, position) => <li key={position}><Check aria-hidden="true" /> {point}</li>)}
          </ul>
        </section>
      ) : null}

      <footer className="lesson-cta">
        {questionCount > 0 ? (
          <>
            <p>读完了？用 {questionCount} 道题检查一下自己。</p>
            <button className="button primary large" type="button" onClick={onStart}>
              开始练习 · {questionCount} 题 <ArrowRight aria-hidden="true" />
            </button>
          </>
        ) : (
          <p>这一课的练习题正在准备中。</p>
        )}
      </footer>
    </article>
  );
}

function LessonSectionBlock({ section, index, numbered }: { section: GuideSection; index: number; numbered: boolean }) {
  const headingId = `lesson-section-${index}-title`;
  return (
    <section className="lesson-block" id={`lesson-section-${index}`} aria-labelledby={headingId}>
      <h2 id={headingId} className="block-title">
        {numbered ? <span className="section-num" aria-hidden="true">{index + 1}</span> : null}
        {section.heading}
      </h2>
      {section.body.map((paragraph, position) => <p key={position}>{paragraph}</p>)}
      {section.bullets?.length ? (
        <ul className="bullet-list">
          {section.bullets.map((bullet, position) => <li key={position}>{bullet}</li>)}
        </ul>
      ) : null}
      {section.table ? (
        <div className="table-scroll" role="region" aria-label={section.table.caption ?? `${section.heading} 表格`} tabIndex={0}>
          <table>
            {section.table.caption ? <caption>{section.table.caption}</caption> : null}
            <thead>
              <tr>{section.table.headers.map((header, position) => <th key={position} scope="col">{header}</th>)}</tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {section.note ? (
        <aside className="callout">
          <strong><Lightbulb aria-hidden="true" /> 记住 / Remember</strong>
          <p>{section.note}</p>
        </aside>
      ) : null}
    </section>
  );
}

function ExampleCard({ example, index }: { example: GuideExample; index: number }) {
  const [shown, setShown] = useState(0);
  const [answerShown, setAnswerShown] = useState(false);
  const total = example.steps.length;
  const hasAnswer = Boolean(example.answer);
  const reset = () => {
    setShown(0);
    setAnswerShown(false);
  };

  return (
    <article className="example-card">
      <header>
        <span className="example-tag">例 {index + 1}</span>
        <h3>{example.title}</h3>
      </header>
      <p className="example-problem">{example.problem}</p>
      {total > 0 || hasAnswer ? (
        <div className="example-work" aria-live="polite">
          {shown > 0 ? (
            <ol className="example-steps">
              {example.steps.slice(0, shown).map((step, position) => <li key={position}>{step}</li>)}
            </ol>
          ) : null}
          {answerShown ? (
            <div className="example-answer">
              <strong>答案</strong>
              <p>{example.answer}</p>
            </div>
          ) : null}
        </div>
      ) : null}
      {total > 0 || hasAnswer ? (
        <div className="example-actions">
          {shown < total ? (
            <button className="button secondary" type="button" onClick={() => setShown(shown + 1)}>
              下一步 <span className="step-count">{shown + 1}/{total}</span>
            </button>
          ) : hasAnswer && !answerShown ? (
            <button className="button secondary" type="button" onClick={() => setAnswerShown(true)}>
              <Eye aria-hidden="true" /> 看答案
            </button>
          ) : null}
          {shown < total ? (
            <button className="button ghost" type="button" onClick={() => { setShown(total); setAnswerShown(hasAnswer); }}>全部显示</button>
          ) : null}
          {shown > 0 || answerShown ? (
            <button className="button ghost" type="button" onClick={reset}><RotateCcw aria-hidden="true" /> 重来</button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

interface LessonResultProps {
  lesson: Lesson;
  result: QuizResult;
  questionCount: number;
  mastery: number;
  summary: string[];
  hasNext: boolean;
  onRetry: () => void;
  onNext: () => void;
  onCourses: () => void;
  onReview: () => void;
}

function LessonResult({ lesson, result, questionCount, mastery, summary, hasNext, onRetry, onNext, onCourses, onReview }: LessonResultProps) {
  const ratio = result.score / Math.max(1, result.total);
  const percent = Math.round(ratio * 100);
  const passed = ratio >= 0.7;
  const message = result.correct === questionCount
    ? '全部答对！这一课已经很稳，加入了你的掌握地图。'
    : passed
      ? '大部分掌握了。答错的题会安排进间隔复习。'
      : '还差一点。回到课文看看重点和例题，再练一次会更稳。';

  return (
    <section className="lesson-result" aria-labelledby="result-title">
      <div className="result-hero">
        <div className={passed ? 'score-ring passed' : 'score-ring'} style={{ '--pct': `${percent}%` } as CSSProperties}>
          <strong>{percent}%</strong>
        </div>
        <div>
          <p className="eyebrow">本课总结 · {lesson.title}</p>
          <h1 id="result-title">答对 {result.correct} / {questionCount} 题</h1>
          <p>{message}</p>
          <p className="muted">本课掌握度：<strong>{mastery}%</strong></p>
        </div>
      </div>

      {result.missed.length ? (
        <section className="card" aria-labelledby="result-missed">
          <h2 id="result-missed" className="block-title"><RotateCcw aria-hidden="true" /> 再看一下这几题</h2>
          <ul className="missed-list">
            {result.missed.map((item) => (
              <li key={item.id}>
                <strong>{item.prompt}</strong>
                <p>{item.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {summary.length ? (
        <section className="card" aria-labelledby="result-summary">
          <h2 id="result-summary" className="block-title"><Star aria-hidden="true" /> 本课要点</h2>
          <ul className="check-list">
            {summary.map((point, position) => <li key={position}><Check aria-hidden="true" /> {point}</li>)}
          </ul>
        </section>
      ) : null}

      <div className="result-actions">
        <button className="button secondary" type="button" onClick={onRetry}><RotateCcw aria-hidden="true" /> 再练一次</button>
        <button className="button primary" type="button" onClick={onNext}>{hasNext ? '下一课' : '完成'} <ArrowRight aria-hidden="true" /></button>
        <button className="button ghost" type="button" onClick={onCourses}>回到课程</button>
        <button className="button ghost" type="button" onClick={onReview}><BookOpen aria-hidden="true" /> 回到课文</button>
      </div>
    </section>
  );
}

function BalanceLab() {
  const [value, setValue] = useState(0);
  const states = [
    { equation: '2x + 5 = 17', left: ['x', 'x', '+5'], right: ['17'], action: '两边同时减去 5', hint: '要消去左边的 +5，等式两边都要做什么？' },
    { equation: '2x = 12', left: ['x', 'x'], right: ['12'], action: '两边同时除以 2', hint: '两个相同的 x 合起来等于 12，怎样找一个 x？' },
    { equation: 'x = 6', left: ['x'], right: ['6'], action: '代回原式检查', hint: '把 6 代入 2x + 5，结果是否为 17？' },
  ];
  const state = states[value];
  return (
    <section className="lesson-block balance-lab" aria-labelledby="balance-title">
      <h2 id="balance-title" className="block-title"><Sparkles aria-hidden="true" /> 互动实验：保持两边平衡</h2>
      <p>{state.hint}</p>
      <div className="equation-display" aria-live="polite">{state.equation}</div>
      <div className="scale" data-step={value} aria-hidden="true">
        <div className="scale-pan">{state.left.map((block, index) => <span key={`${block}-${index}`}>{block}</span>)}</div>
        <b className="scale-equals">=</b>
        <div className="scale-pan">{state.right.map((block, index) => <span key={`${block}-${index}`}>{block}</span>)}</div>
      </div>
      <div className="button-row">
        <button className="button ghost" type="button" disabled={value === 0} onClick={() => setValue(value - 1)}><RotateCcw aria-hidden="true" /> 重看</button>
        <button className="button secondary" type="button" disabled={value === states.length - 1} onClick={() => setValue(Math.min(states.length - 1, value + 1))}>{state.action} <ArrowRight aria-hidden="true" /></button>
      </div>
      {value === states.length - 1 ? (
        <div className="feedback success">
          <CheckCircle2 aria-hidden="true" />
          <div><strong>平衡保持住了</strong><p>2(6) + 5 = 17，所以 x = 6 正确。所谓“移项变号”，本质是两边进行相反运算。</p></div>
        </div>
      ) : null}
    </section>
  );
}
