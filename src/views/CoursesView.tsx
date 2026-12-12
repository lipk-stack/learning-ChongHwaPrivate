import { useMemo, useState } from 'react';
import { ArrowRight, BookMarked, CheckCircle2, Circle, Clock3, NotebookPen, Search } from 'lucide-react';
import { getSubject, getSubjectsByStage } from '../data/curriculum';
import { subjectMastery } from '../lib/mastery';
import { useApp } from '../state/AppContext';
import { StageSwitch, SubjectMark, accentStyle } from '../components/AppShell';
import type { Lesson } from '../types';

export function CoursesView() {
  const { stage, selectedSubjectId, setSelectedSubjectId, progress, openLesson } = useApp();
  const [query, setQuery] = useState('');
  const stageSubjects = getSubjectsByStage(stage);
  const selected = getSubject(selectedSubjectId) ?? stageSubjects[0];
  const filteredLessons = useMemo(() => {
    if (!selected) return [];
    const value = query.trim().toLowerCase();
    const all = selected.modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));
    if (!value) return all;
    return all.filter(({ module, lesson }) => [module.title, lesson.title, lesson.summary, ...lesson.tags].join(' ').toLowerCase().includes(value));
  }, [selected, query]);

  const row = (moduleTitle: string, lesson: Lesson) => (
    <LessonRow
      key={lesson.id}
      moduleTitle={moduleTitle}
      lesson={lesson}
      completed={progress.completedLessonIds.includes(lesson.id)}
      mastery={progress.mastery[lesson.id] ?? 0}
      onOpen={openLesson}
    />
  );

  const lessonCount = selected ? selected.modules.reduce((sum, module) => sum + module.lessons.length, 0) : 0;
  const doneCount = selected
    ? selected.modules.flatMap((module) => module.lessons).filter((lesson) => progress.completedLessonIds.includes(lesson.id)).length
    : 0;

  return (
    <div className="page courses-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">完整课程地图</p>
          <h1>{stage === 'entrance' ? '小六衔接复习' : '初一全科课程'}</h1>
          <p className="lead">{stage === 'entrance' ? '先打稳五科基础，再用限时任务练速度和准确度。' : '每一课先读课文，再做几道题检查。按隆中华校方课程简介整理。'}</p>
        </div>
        <StageSwitch />
      </header>

      <div className="subject-tabs" role="tablist" aria-label="选择科目">
        {stageSubjects.map((subject) => (
          <button
            key={subject.id}
            type="button"
            role="tab"
            aria-selected={selected?.id === subject.id}
            className={selected?.id === subject.id ? 'subject-tab active' : 'subject-tab'}
            style={accentStyle(subject)}
            onClick={() => setSelectedSubjectId(subject.id)}
          >
            <SubjectMark subject={subject} size="sm" />
            {subject.name}
          </button>
        ))}
      </div>

      {selected ? (
        <div className="course-layout">
          <aside className="card subject-overview" style={accentStyle(selected)}>
            <div className="focus-top">
              <SubjectMark subject={selected} size="lg" />
              <div>
                <p className="eyebrow">{selected.englishName}</p>
                <h2>{selected.name}</h2>
              </div>
            </div>
            <p className="muted">{selected.description}</p>
            <div className="progress-label"><span>已完成 {doneCount} / {lessonCount} 课</span><strong>{subjectMastery(progress, selected.id)}% 掌握</strong></div>
            <div className="progress-track accent"><span style={{ width: `${Math.round((doneCount / Math.max(1, lessonCount)) * 100)}%` }} /></div>
            <dl className="facts">
              <div><dt>作答语言</dt><dd>{selected.answerLanguage}</dd></div>
              <div><dt>模块</dt><dd>{selected.modules.length}</dd></div>
              <div><dt>课程</dt><dd>{lessonCount}</dd></div>
            </dl>
            <details className="scope">
              <summary>校方课程范围</summary>
              <ul className="check-list">
                {selected.officialScope.map((item) => <li key={item}><CheckCircle2 aria-hidden="true" /> {item}</li>)}
              </ul>
            </details>
          </aside>

          <section className="stack" aria-label="学习路径">
            <label className="search-field">
              <Search aria-hidden="true" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`搜索${selected.name}`} aria-label="搜索这个科目" />
            </label>
            {query ? (
              <section className="card module-card">
                <h3>搜索结果 · {filteredLessons.length}</h3>
                <ul className="row-list">{filteredLessons.map(({ module, lesson }) => row(module.title, lesson))}</ul>
              </section>
            ) : selected.modules.map((module, moduleIndex) => (
              <section className="card module-card" key={module.id} style={accentStyle(selected)}>
                <div className="module-head">
                  <span className="module-num">{String(moduleIndex + 1).padStart(2, '0')}</span>
                  <div><h3>{module.title}</h3><p className="muted small">{module.description}</p></div>
                </div>
                <ul className="row-list">{module.lessons.map((lesson) => row(module.title, lesson))}</ul>
              </section>
            ))}
            <div className="note-card">
              <BookMarked aria-hidden="true" />
              <div><strong>内容不是课本复制</strong><p>课程以官方主题为骨架，使用原创解释、例子和练习；取得 2027 书单后可继续校准章节顺序。</p></div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function LessonRow({ moduleTitle, lesson, completed, mastery, onOpen }: { moduleTitle: string; lesson: Lesson; completed: boolean; mastery: number; onOpen: (id: string) => void }) {
  return (
    <li>
      <button type="button" className="list-row lesson-row" onClick={() => onOpen(lesson.id)}>
        <span className={completed ? 'lesson-status done' : 'lesson-status'}>
          {completed ? <CheckCircle2 aria-hidden="true" /> : <Circle aria-hidden="true" />}
          <span className="sr-only">{completed ? '已掌握' : '未完成'}</span>
        </span>
        <span className="row-main">
          <strong>{lesson.title}</strong>
          <small>
            <span className="sr-only">{moduleTitle} · </span>
            <Clock3 aria-hidden="true" /> {lesson.minutes} 分钟 · <NotebookPen aria-hidden="true" /> 课文 + {lesson.checks.length} 题
          </small>
        </span>
        <span className="mini-meter" role="img" aria-label={`掌握度 ${mastery}%`}>
          <i style={{ width: `${mastery}%` }} />
        </span>
        <ArrowRight className="row-arrow" aria-hidden="true" />
      </button>
    </li>
  );
}
