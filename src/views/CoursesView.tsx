import { useMemo, useState } from 'react';
import { ArrowRight, BookMarked, CheckCircle2, Clock3, Search, Sparkles } from 'lucide-react';
import { getSubject, getSubjectsByStage } from '../data/curriculum';
import { subjectMastery } from '../lib/mastery';
import { useApp } from '../state/AppContext';
import { StageSwitch } from '../components/AppShell';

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

  return (
    <div className="page courses-page">
      <section className="courses-header">
        <div>
          <p className="section-label">完整课程地图</p>
          <h1>{stage === 'entrance' ? '入学评估准备' : '初一全科课程'}</h1>
          <p>{stage === 'entrance' ? '先打稳五科基础，再用限时任务练速度和准确度。' : '按隆中华校方课程简介整理，并保留统考与政府轨语言差异。'}</p>
        </div>
        <StageSwitch />
      </section>

      <div className="subject-tabs" role="tablist" aria-label="选择科目">
        {stageSubjects.map((subject) => (
          <button
            key={subject.id}
            type="button"
            role="tab"
            aria-selected={selected?.id === subject.id}
            className={selected?.id === subject.id ? 'subject-tab active' : 'subject-tab'}
            onClick={() => setSelectedSubjectId(subject.id)}
          >
            <span style={{ background: subject.accent }}>{subject.shortName}</span>
            {subject.name}
          </button>
        ))}
      </div>

      {selected ? (
        <div className="course-workspace">
          <aside className="course-overview">
            <span className="large-subject-mark" style={{ background: selected.accent }}>{selected.shortName}</span>
            <h2>{selected.name}</h2>
            <p>{selected.description}</p>
            <dl>
              <div><dt>作答语言</dt><dd>{selected.answerLanguage}</dd></div>
              <div><dt>模块</dt><dd>{selected.modules.length}</dd></div>
              <div><dt>课程</dt><dd>{selected.modules.reduce((sum, module) => sum + module.lessons.length, 0)}</dd></div>
              <div><dt>掌握度</dt><dd>{subjectMastery(progress, selected.id)}%</dd></div>
            </dl>
            <div className="scope-list"><strong>校方课程范围</strong>{selected.officialScope.map((item) => <span key={item}><CheckCircle2 /> {item}</span>)}</div>
          </aside>
          <section className="course-content">
            <div className="course-toolbar">
              <div><p className="section-label">{selected.englishName}</p><h2>学习路径</h2></div>
              <label className="search-field"><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索这个科目" /></label>
            </div>
            {query ? (
              <div className="module-block"><h3>搜索结果</h3><div className="lesson-list">{filteredLessons.map(({ module, lesson }) => (
                <LessonRow key={lesson.id} moduleTitle={module.title} lessonId={lesson.id} title={lesson.title} minutes={lesson.minutes} completed={progress.completedLessonIds.includes(lesson.id)} mastery={progress.mastery[lesson.id] ?? 0} onOpen={openLesson} />
              ))}</div></div>
            ) : selected.modules.map((module, moduleIndex) => (
              <section className="module-block" key={module.id}>
                <div className="module-heading"><span>{String(moduleIndex + 1).padStart(2, '0')}</span><div><h3>{module.title}</h3><p>{module.description}</p></div></div>
                <div className="lesson-list">
                  {module.lessons.map((lesson) => (
                    <LessonRow key={lesson.id} moduleTitle={module.title} lessonId={lesson.id} title={lesson.title} minutes={lesson.minutes} completed={progress.completedLessonIds.includes(lesson.id)} mastery={progress.mastery[lesson.id] ?? 0} onOpen={openLesson} />
                  ))}
                </div>
              </section>
            ))}
            <div className="coverage-note"><BookMarked /><div><strong>内容不是课本复制</strong><p>课程以官方主题为骨架，使用原创解释、例子和练习；取得 2027 书单后可继续校准章节顺序。</p></div></div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function LessonRow({ moduleTitle, lessonId, title, minutes, completed, mastery, onOpen }: { moduleTitle: string; lessonId: string; title: string; minutes: number; completed: boolean; mastery: number; onOpen: (id: string) => void }) {
  return (
    <button type="button" className="lesson-row" onClick={() => onOpen(lessonId)}>
      <span className={completed ? 'lesson-status completed' : 'lesson-status'}>{completed ? <CheckCircle2 /> : <Sparkles />}</span>
      <span className="lesson-row-main"><small>{moduleTitle}</small><strong>{title}</strong><em><Clock3 /> {minutes} 分钟</em></span>
      <span className="lesson-mastery"><i style={{ width: `${mastery}%` }} /><small>{mastery}%</small></span>
      <ArrowRight />
    </button>
  );
}

