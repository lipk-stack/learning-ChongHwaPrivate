import { Award, BookOpenCheck, CalendarCheck2, CheckCircle2, Clock3, Flame, Star, Trophy } from 'lucide-react';
import { getSubjectsByStage, lessonRefs } from '../data/curriculum';
import { subjectMastery } from '../lib/mastery';
import { useApp } from '../state/AppContext';
import { StageSwitch } from '../components/AppShell';

const achievementLabels: Record<string, string> = {
  'first-step': '完成第一课',
  'ten-lessons': '十课里程碑',
  'mastery-90': '单课掌握 90%',
};

export function ProgressView() {
  const { stage, progress, openLesson } = useApp();
  const stageSubjects = getSubjectsByStage(stage);
  const stageLessons = lessonRefs.filter((entry) => entry.subject.stage === stage);
  const completed = stageLessons.filter((entry) => progress.completedLessonIds.includes(entry.lesson.id)).length;
  const studiedMinutes = progress.attempts.reduce((sum, attempt) => sum + attempt.durationMinutes, 0);
  const recentAttempts = [...progress.attempts].reverse().slice(0, 6);
  return (
    <div className="page progress-page">
      <section className="progress-header">
        <div><p className="section-label">学习记录</p><h1>看见真正掌握的每一步</h1><p>掌握度综合正确率与间隔复习；完成一次不等于永远学会。</p></div>
        <StageSwitch />
      </section>

      <section className="progress-summary">
        <div><span><Flame /></span><strong>{progress.streak}</strong><small>连续学习天数</small></div>
        <div><span><Star /></span><strong>{progress.stars}</strong><small>掌握星</small></div>
        <div><span><BookOpenCheck /></span><strong>{completed}/{stageLessons.length}</strong><small>{stage === 'entrance' ? '入学课程完成' : '初一课程完成'}</small></div>
        <div><span><Clock3 /></span><strong>{studiedMinutes}</strong><small>专注分钟</small></div>
      </section>

      <div className="progress-grid">
        <section className="mastery-section">
          <div className="section-heading-row"><div><p className="section-label">科目掌握</p><h2>能力地图</h2></div><span className="stage-coverage">{Math.round((completed / Math.max(1, stageLessons.length)) * 100)}% 覆盖</span></div>
          <div className="mastery-list">{stageSubjects.map((subject) => {
            const mastery = subjectMastery(progress, subject.id);
            const lessons = subject.modules.flatMap((module) => module.lessons);
            const subjectCompleted = lessons.filter((lesson) => progress.completedLessonIds.includes(lesson.id)).length;
            return <article key={subject.id} className="mastery-row"><span className="mastery-subject" style={{ background: subject.accent }}>{subject.shortName}</span><div><strong>{subject.name}</strong><small>{subjectCompleted}/{lessons.length} 节完成</small><div className="mastery-track"><i style={{ width: `${mastery}%`, background: subject.accent }} /></div></div><b>{mastery}%</b></article>;
          })}</div>
        </section>

        <aside className="progress-aside">
          <section className="achievement-panel"><div className="section-heading-row compact"><h2>里程碑</h2><Award /></div>{progress.earnedAchievements.length ? progress.earnedAchievements.map((id) => <div className="achievement-row" key={id}><span><Trophy /></span><div><strong>{achievementLabels[id] ?? id}</strong><small>继续稳定练习，能力会留下来。</small></div></div>) : <div className="empty-mini"><Trophy /><p>完成第一课后，里程碑会出现在这里。</p></div>}</section>
          <section className="review-panel"><div className="section-heading-row compact"><h2>间隔复习</h2><CalendarCheck2 /></div><strong>{progress.reviewQueue.length}</strong><p>个课题已经排入复习队列。到期内容会自动回到“今日计划”。</p></section>
        </aside>
      </div>

      <section className="recent-section">
        <div className="section-heading-row"><div><p className="section-label">最近活动</p><h2>学习证据</h2></div></div>
        {recentAttempts.length ? <div className="recent-table">{recentAttempts.map((attempt) => {
          const entry = lessonRefs.find((item) => item.lesson.id === attempt.lessonId);
          if (!entry) return null;
          return <button type="button" key={`${attempt.lessonId}-${attempt.completedAt}`} onClick={() => openLesson(attempt.lessonId)}><span style={{ background: entry.subject.accent }}>{entry.subject.shortName}</span><div><strong>{entry.lesson.title}</strong><small>{new Date(attempt.completedAt).toLocaleDateString('zh-MY')} · {attempt.durationMinutes} 分钟</small></div><em>{attempt.score}/{attempt.total}</em><CheckCircle2 /></button>;
        })}</div> : <div className="empty-inline"><CalendarCheck2 /><div><strong>还没有学习记录</strong><p>完成一课或能力诊断后，这里会显示可核对的进步证据。</p></div></div>}
      </section>
    </div>
  );
}

