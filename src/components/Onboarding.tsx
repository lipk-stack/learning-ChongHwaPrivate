import { useState } from 'react';
import { ArrowRight, BookHeart, Check, LockKeyhole, Music2, Puzzle, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../state/AppContext';

const interests = [
  { value: '故事', label: '故事', icon: BookHeart },
  { value: '解谜', label: '解谜', icon: Puzzle },
  { value: '竞赛', label: '竞赛', icon: Trophy },
  { value: '音乐', label: '音乐', icon: Music2 },
];

export function Onboarding() {
  const { profile, finishSetup } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.name === '同学' ? '' : profile.name);
  const [dailyMinutes, setDailyMinutes] = useState(profile.dailyMinutes);
  const [selectedInterests, setSelectedInterests] = useState(profile.interests);
  const [parentPin, setParentPin] = useState('');

  const toggleInterest = (value: string) => {
    setSelectedInterests((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  };

  const finish = () => {
    finishSetup({
      name: name.trim() || '同学',
      dailyMinutes,
      interests: selectedInterests.length ? selectedInterests : profile.interests,
      parentPin,
    });
  };

  return (
    <div className="onboarding-backdrop" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <section className="onboarding-panel">
        <div className="onboarding-visual" aria-hidden="true">
          <span className="brand-mark large">知</span>
          <p><Sparkles /> 先读懂课文，再练几道题。</p>
        </div>
        <div className="onboarding-content">
          <div className="dots" role="img" aria-label={`设置进度 ${step + 1}/3`}>
            {[0, 1, 2].map((index) => <span key={index} className={index <= step ? 'active' : ''} />)}
          </div>
          {step === 0 ? (
            <>
              <p className="eyebrow">你的学习空间</p>
              <h1 id="onboarding-title">欢迎来到知行伴学</h1>
              <p>这是为隆中华初一课程准备的私人学习空间，也保留小六衔接复习。先告诉我该怎么称呼你。</p>
              <label className="field-label" htmlFor="student-name">你的名字或昵称</label>
              <input
                id="student-name"
                className="text-input large"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="例如：小林"
                autoComplete="nickname"
                autoFocus
              />
              <div className="check-list facts-list">
                <span><Check aria-hidden="true" /> 吉隆坡校本部</span>
                <span><Check aria-hidden="true" /> 统考与 KSSM 双轨对照</span>
                <span><Check aria-hidden="true" /> 华文、BM、English、数学、科学</span>
              </div>
            </>
          ) : null}
          {step === 1 ? (
            <>
              <p className="eyebrow">让学习更像你</p>
              <h1 id="onboarding-title">怎样学最有劲？</h1>
              <p>我们会把你喜欢的方式融入任务。每一课仍然以真正掌握为目标。</p>
              <div className="option-grid">
                {interests.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    className={selectedInterests.includes(value) ? 'option-card selected' : 'option-card'}
                    aria-pressed={selectedInterests.includes(value)}
                    onClick={() => toggleInterest(value)}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                    {selectedInterests.includes(value) ? <Check className="option-check" aria-hidden="true" /> : null}
                  </button>
                ))}
              </div>
              <label className="field-label" htmlFor="daily-minutes">每天专注时间：{dailyMinutes} 分钟</label>
              <input
                id="daily-minutes"
                type="range"
                min="15"
                max="60"
                step="5"
                value={dailyMinutes}
                onChange={(event) => setDailyMinutes(Number(event.target.value))}
              />
              <div className="range-labels"><span>15 分钟</span><span>60 分钟</span></div>
            </>
          ) : null}
          {step === 2 ? (
            <>
              <p className="eyebrow">家长与隐私</p>
              <h1 id="onboarding-title">设一个家长 PIN</h1>
              <p>家长区可以查看进度、备份资料和管理聊天记录。PIN 只保存在这台设备。</p>
              <label className="field-label" htmlFor="parent-pin">4–6 位数字 PIN</label>
              <div className="input-with-icon">
                <LockKeyhole aria-hidden="true" />
                <input
                  id="parent-pin"
                className="text-input large"
                  value={parentPin}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  onChange={(event) => setParentPin(event.target.value.replace(/\D/g, ''))}
                  placeholder="可稍后设置"
                />
              </div>
              <div className="note-card">
                <LockKeyhole aria-hidden="true" />
                <div>
                  <strong>免费、离线优先</strong>
                  <p>课程、进度和基础问答可在设备上运行。不会把孩子资料用于广告。</p>
                </div>
              </div>
            </>
          ) : null}
          <div className="onboarding-actions">
            {step > 0 ? <button className="button ghost" type="button" onClick={() => setStep(step - 1)}>上一步</button> : <span />}
            {step < 2 ? (
              <button className="button primary" type="button" onClick={() => setStep(step + 1)}>
                继续 <ArrowRight aria-hidden="true" />
              </button>
            ) : (
              <button className="button primary" type="button" onClick={finish}>
                开始学习 <ArrowRight aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

