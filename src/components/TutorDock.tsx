import { useMemo, useState } from 'react';
import { BookOpenCheck, ChevronDown, Languages, MessageCircleQuestion, Send, Sparkles, X } from 'lucide-react';
import { getSubject, subjects } from '../data/curriculum';
import { useApp } from '../state/AppContext';

const suggestions = [
  '为什么移项后符号会改变？',
  'Bagaimanakah saya mengenal pasti isi utama?',
  'How do I write a stronger topic sentence?',
];

export function TutorDock({ fullPage = false }: { fullPage?: boolean }) {
  const {
    progress,
    selectedSubjectId,
    setSelectedSubjectId,
    sendTutorQuestion,
    openLesson,
    tutorOpen,
    setTutorOpen,
  } = useApp();
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const selected = getSubject(selectedSubjectId) ?? subjects[0];
  const messages = useMemo(
    () => progress.chatHistory.slice(fullPage ? -20 : -4),
    [progress.chatHistory, fullPage],
  );

  const submit = (value = question) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setSending(true);
    window.setTimeout(() => {
      sendTutorQuestion(trimmed, selectedSubjectId);
      setQuestion('');
      setSending(false);
    }, 260);
  };

  return (
    <aside className={`${fullPage ? 'tutor-page-panel' : 'tutor-dock'} ${tutorOpen || fullPage ? 'open' : ''}`} aria-label="课程老师">
      {!fullPage ? <div className="sheet-handle" aria-hidden="true" /> : null}
      <header className="tutor-header">
        <div className="tutor-title"><span><MessageCircleQuestion /></span><div><strong>问老师</strong><small>只根据已核对课程回答</small></div></div>
        {!fullPage ? <button className="icon-button" type="button" onClick={() => setTutorOpen(false)} aria-label="关闭老师"><X /></button> : null}
      </header>

      <label className="tutor-subject-select">
        <BookOpenCheck aria-hidden="true" />
        <select value={selected?.id} onChange={(event) => setSelectedSubjectId(event.target.value)} aria-label="选择提问科目">
          {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.stage === 'entrance' ? '小六衔接 · ' : '初一 · '}{subject.name}</option>)}
        </select>
        <ChevronDown aria-hidden="true" />
      </label>

      <div className="language-mode"><Languages /><span>{selected?.answerLanguage}</span></div>

      <div className="tutor-messages" aria-live="polite">
        {messages.length === 0 ? (
          <div className="tutor-empty">
            <Sparkles />
            <h3>有哪里不明白？</h3>
            <p>可以用华文、Bahasa Melayu 或 English 提问。我会先找课程证据，再解释。</p>
            <div className="suggestion-list">
              {suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => submit(suggestion)}>{suggestion}</button>)}
            </div>
          </div>
        ) : messages.map((message) => (
          <article key={message.id} className={`chat-message ${message.role}`}>
            <span className="chat-role">{message.role === 'student' ? '你的问题' : '老师的解答'}</span>
            <p>{message.text}</p>
            {message.citations?.length ? (
              <div className="chat-citations">
                <strong>课程依据</strong>
                {message.citations.map((citation) => (
                  <button type="button" key={`${message.id}-${citation.lessonId}`} onClick={() => openLesson(citation.lessonId)}>
                    <BookOpenCheck /> {citation.label}
                  </button>
                ))}
              </div>
            ) : null}
            {message.role === 'tutor' ? <small className={`confidence ${message.confidence}`}>{message.confidence === 'high' ? '高匹配度' : message.confidence === 'medium' ? '相关课程匹配' : '资料不足'}</small> : null}
          </article>
        ))}
        {sending ? <div className="typing-indicator"><i /><i /><i /><span>正在课程中找证据…</span></div> : null}
      </div>

      <form className="tutor-composer" onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="输入你的问题…" rows={fullPage ? 3 : 2} />
        <button type="submit" className="send-button" disabled={!question.trim() || sending} aria-label="发送问题"><Send /></button>
      </form>
      {!fullPage ? <button type="button" className="collapse-tutor" onClick={() => setTutorOpen(!tutorOpen)}>{tutorOpen ? '收起老师' : '打开老师'}</button> : null}
    </aside>
  );
}

