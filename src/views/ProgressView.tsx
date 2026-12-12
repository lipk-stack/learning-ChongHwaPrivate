import { Award, BookOpenCheck, CalendarCheck2, CheckCircle2, Clock3, Flame, Star, Trophy } from 'lucide-react';
import { getSubjectsByStage, lessonRefs } from '../data/curriculum';
import { subjectMastery } from '../lib/mastery';
import { useApp } from '../state/AppContext';
import { StageSwitch, SubjectMark, accentStyle } from '../components/AppShell';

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
      <header className="page-header">
        <div>
          <p className="eyebrow">学习记录</p>
          <h1>看见真正掌握的每一步</h1>
          <p className="lead">掌握度综合正确率与间隔复习；完成一次不等于永远学会。</p>
        </div>
        <StageSwitch />
      </header>

      <section className="stat-grid" aria-label="学习统计">
        <div className="stat-card"><Flame aria-hidden="true" /><strong>{progress.streak}</strong><small>连续学习天数</small></div>
        <div className="stat-card"><Star aria-hidden="true" /><strong>{progress.stars}</strong><small>掌握星</small></div>
        <div className="stat-card"><BookOpenCheck aria-hidden="true" /><strong>{completed}/{stageLessons.length}</strong><small>{stage === 'entrance' ? '衔接课程完成' : '初一课程完成'}</small></div>
        <div className="stat-card"><Clock3 aria-hidden="true" /><strong>{studiedMinutes}</strong><small>专注分钟</small></div>
      </section>

      <div className="two-col">
        <section className="card" aria-labelledby="mastery-title">
          <div className="card-head">
            <h2 id="mastery-title">能力地图</h2>
            <span className="chip">{Math.round((completed / Math.max(1, stageLessons.length)) * 100)}% 覆盖</span>
          </div>
          <ul className="row-list">{stageSubjects.map((subject) => {
            const mastery = subjectMastery(progress, subject.id);
            const lessons = subject.modules.flatMap((module) => module.lessons);
            const subjectCompleted = lessons.filter((lesson) => progress.completedLessonIds.includes(lesson.id)).length;
            return (
              <li key={subject.id} className="list-row static" style={accentStyle(subject)}>
                <SubjectMark subject={subject} size="sm" />
                <span className="row-main">
                  <strong>{subject.name}</strong>
                  <small>{subjectCompleted}/{lessons.length} 节完成</small>
                  <span className="progress-track accent thin"><span style={{ width: `${mastery}%` }} /></span>
                </span>
                <strong className="row-value">{mastery}%</strong>
              </li>
            );
          })}</ul>
        </section>

        <aside className="stack">
          <section className="card" aria-labelledby="achievement-title">
            <div className="card-head"><h2 id="achievement-title">里程碑</h2><Award aria-hidden="true" /></div>
            {progress.earnedAchievements.length ? (
              <ul className="row-list">{progress.earnedAchievements.map((id) => (
                <li className="list-row static" key={id}><span className="tile-icon"><Trophy aria-hidden="true" /></span><span className="row-main"><strong>{achievementLabels[id] ?? id}</strong><small>继续稳定练习，能力会留下来。</small></span></li>
              ))}</ul>
            ) : <p className="muted">完成第一课后，里程碑会出现在这里。</p>}
          </section>
          <section className="card" aria-labelledby="review-title">
            <div className="card-head"><h2 id="review-title">间隔复习</h2><CalendarCheck2 aria-hidden="true" /></div>
            <p className="big-number">{progress.reviewQueue.length}</p>
            <p className="muted">个课题已经排入复习队列。到期内容会自动回到“今日计划”。</p>
          </section>
        </aside>
      </div>

      <section className="card" aria-labelledby="recent-title">
        <div className="card-head"><h2 id="recent-title">最近活动</h2></div>
        {recentAttempts.length ? (
          <ul className="row-list">{recentAttempts.map((attempt) => {
            const entry = lessonRefs.find((item) => item.lesson.id === attempt.lessonId);
            if (!entry) return null;
            return (
              <li key={`${attempt.lessonId}-${attempt.completedAt}`}>
                <button type="button" className="list-row" onClick={() => openLesson(attempt.lessonId)}>
                  <SubjectMark subject={entry.subject} size="sm" />
                  <span className="row-main"><strong>{entry.lesson.title}</strong><small>{new Date(attempt.completedAt).toLocaleDateString('zh-MY')} · {attempt.durationMinutes} 分钟</small></span>
                  <strong className="row-value">{attempt.score}/{attempt.total}</strong>
                  <CheckCircle2 className="row-arrow" aria-hidden="true" />
                </button>
              </li>
            );
          })}</ul>
        ) : (
          <div className="empty-inline"><CalendarCheck2 aria-hidden="true" /><div><strong>还没有学习记录</strong><p>完成一课或能力诊断后，这里会显示可核对的进步证据。</p></div></div>
        )}
      </section>
    </div>
  );
}
