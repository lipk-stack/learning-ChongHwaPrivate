import { useState } from 'react';
import { Check, Heart, LockKeyhole, Save, ShieldCheck, UserRound } from 'lucide-react';
import { useApp } from '../state/AppContext';

const interestOptions = ['故事', '解谜', '竞赛', '音乐'];

export function SettingsView() {
  const { profile, updateProfile, setRoute } = useApp();
  const [name, setName] = useState(profile.name);
  const [minutes, setMinutes] = useState(profile.dailyMinutes);
  const [pin, setPin] = useState(profile.parentPin);
  const [interests, setInterests] = useState(profile.interests);
  const [saved, setSaved] = useState(false);
  const save = () => {
    updateProfile({ name: name.trim() || '同学', dailyMinutes: minutes, parentPin: pin, interests });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };
  return (
    <div className="page settings-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">个人设置</p>
          <h1>让学习空间适合你</h1>
          <p className="lead">调整称呼、每日节奏和动力方式。课程语言由学校科目规则决定。</p>
        </div>
        <button className="button secondary" type="button" onClick={() => setRoute('parent')}><ShieldCheck aria-hidden="true" /> 家长区</button>
      </header>
      <div className="card-grid">
        <section className="card form-card">
          <div className="card-title"><span className="tile-icon"><UserRound aria-hidden="true" /></span><div><h2>学习者资料</h2><p className="muted small">只保存在设备和你主动建立的备份中。</p></div></div>
          <label className="field-label">名字或昵称<input className="text-input" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <dl className="facts">
            <div><dt>年龄</dt><dd>{profile.age} 岁</dd></div>
            <div><dt>目前学校</dt><dd>{profile.currentSchool}</dd></div>
            <div><dt>目标</dt><dd>KL 校本部 · 初中（初一起）</dd></div>
          </dl>
          <label className="field-label">每日专注目标：{minutes} 分钟<input type="range" min="15" max="60" step="5" value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} /></label>
        </section>
        <section className="card form-card">
          <div className="card-title"><span className="tile-icon"><Heart aria-hidden="true" /></span><div><h2>动力偏好</h2><p className="muted small">这些偏好会影响每日任务的呈现方式。</p></div></div>
          <div className="chip-row">{interestOptions.map((interest) => (
            <button type="button" key={interest} aria-pressed={interests.includes(interest)} className={interests.includes(interest) ? 'chip-button selected' : 'chip-button'} onClick={() => setInterests((current) => current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest])}>
              {interests.includes(interest) ? <Check aria-hidden="true" /> : null}{interest}
            </button>
          ))}</div>
          <div className="note-card"><div><strong>数学与科学语言</strong><p>华文优先解释，保留 English terms；政府轨 Mathematics / Science 以 English 作答。</p></div></div>
        </section>
        <section className="card form-card">
          <div className="card-title"><span className="tile-icon"><LockKeyhole aria-hidden="true" /></span><div><h2>家长 PIN</h2><p className="muted small">保护聊天查看、备份与重置功能。</p></div></div>
          <label className="field-label">4–6 位数字<input className="text-input" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="尚未设置" /></label>
          <p className="muted small">PIN 不会上传。如果忘记 PIN，可清除浏览器站点资料，但本机学习进度也会一起删除；请先备份。</p>
        </section>
      </div>
      <div className="save-bar">
        <button className="button primary" type="button" onClick={save}><Save aria-hidden="true" /> 保存设置</button>
        {saved ? <span className="saved-note" role="status"><Check aria-hidden="true" /> 已保存</span> : null}
      </div>
    </div>
  );
}
