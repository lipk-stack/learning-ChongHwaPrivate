import { useState } from 'react';
import { Check, LockKeyhole, Save, ShieldCheck, UserRound } from 'lucide-react';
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
      <section className="settings-header"><div><p className="section-label">个人设置</p><h1>让学习空间适合你</h1><p>调整称呼、每日节奏和动力方式。课程语言由学校科目规则决定。</p></div><button className="button secondary" type="button" onClick={() => setRoute('parent')}><ShieldCheck /> 家长区</button></section>
      <div className="settings-grid">
        <section className="settings-section"><div className="settings-section-title"><UserRound /><div><h2>学习者资料</h2><p>只保存在设备和你主动建立的备份中。</p></div></div><label className="field-label">名字或昵称<input className="text-input" value={name} onChange={(event) => setName(event.target.value)} /></label><div className="readonly-fields"><span><small>年龄</small><strong>{profile.age} 岁</strong></span><span><small>目前学校</small><strong>{profile.currentSchool}</strong></span><span><small>目标</small><strong>KL 校本部 · 入学＋初一</strong></span></div><label className="field-label">每日专注目标：{minutes} 分钟<input type="range" min="15" max="60" step="5" value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} /></label></section>
        <section className="settings-section"><div className="settings-section-title"><Check /><div><h2>动力偏好</h2><p>这些偏好会影响每日任务的呈现方式。</p></div></div><div className="settings-interest-list">{interestOptions.map((interest) => <button type="button" key={interest} className={interests.includes(interest) ? 'selected' : ''} onClick={() => setInterests((current) => current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest])}>{interest}{interests.includes(interest) ? <Check /> : null}</button>)}</div><div className="language-policy"><strong>数学与科学语言</strong><p>华文优先解释，保留 English terms；政府轨 Mathematics / Science 以 English 作答。</p></div></section>
        <section className="settings-section"><div className="settings-section-title"><LockKeyhole /><div><h2>家长 PIN</h2><p>保护聊天查看、备份与重置功能。</p></div></div><label className="field-label">4–6 位数字<input className="text-input" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="尚未设置" /></label><p className="security-copy">PIN 不会上传。如果忘记 PIN，可清除浏览器站点资料，但本机学习进度也会一起删除；请先备份。</p></section>
      </div>
      <div className="settings-save"><button className="button primary" type="button" onClick={save}><Save /> 保存设置</button>{saved ? <span><Check /> 已保存</span> : null}</div>
    </div>
  );
}

