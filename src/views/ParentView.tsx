import { useRef, useState } from 'react';
import { ArrowRightLeft, CheckCircle2, ClipboardCopy, Download, Eye, EyeOff, FileUp, LockKeyhole, MessageCircleQuestion, ShieldCheck, Trash2 } from 'lucide-react';
import { getCurriculumStats, lessonsById } from '../data/curriculum';
import { exportSnapshot, parseSnapshot } from '../lib/storage';
import { createTransferLink, downloadSnapshot } from '../lib/sync';
import { useApp } from '../state/AppContext';

export function ParentView() {
  const { profile, progress, updateProfile, importData, clearChats, clearProgress } = useApp();
  const [unlocked, setUnlocked] = useState(!profile.parentPin);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [showChats, setShowChats] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const stats = getCurriculumStats();

  if (!unlocked) {
    return (
      <div className="page narrow-page">
        <section className="card lock-card">
          <span className="result-icon"><LockKeyhole aria-hidden="true" /></span>
          <p className="eyebrow">家长区</p>
          <h1>请输入家长 PIN</h1>
          <p className="muted">学习者可自由使用课程；备份、聊天记录和重置功能受 PIN 保护。</p>
          <input className="text-input large pin-input" aria-label="家长 PIN" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={6} autoFocus placeholder="4–6 位 PIN" />
          <button className="button primary" type="button" onClick={() => { if (pin === profile.parentPin) { setUnlocked(true); setMessage(''); } else setMessage('PIN 不正确。'); }}>进入家长区</button>
          {message ? <span className="form-error" role="alert">{message}</span> : null}
        </section>
      </div>
    );
  }

  const snapshot = exportSnapshot(profile, progress);
  const copyTransfer = async () => {
    const link = createTransferLink(snapshot);
    await navigator.clipboard.writeText(link);
    setMessage('转移链接已复制。请在另一台设备的浏览器打开；资料只存在链接的 # 部分。');
  };
  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      importData(parseSnapshot(await file.text()));
      setMessage('资料已成功导入。');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '无法读取这个备份档。');
    }
  };

  return (
    <div className="page parent-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">家长仪表板</p>
          <h1>{profile.name} 的学习概况</h1>
          <p className="lead">聚焦覆盖、掌握和学习习惯，不比较其他孩子。</p>
        </div>
        <span className="chip chip-success"><ShieldCheck aria-hidden="true" /> 本地优先 · 资料保存在浏览器</span>
      </header>

      <section className="stat-grid" aria-label="学习概况">
        <div className="stat-card"><strong>{stats.juniorOneLessons}</strong><small>初一课文已上线</small></div>
        <div className="stat-card"><strong>{progress.completedLessonIds.filter((id) => lessonsById.has(id)).length}</strong><small>已完成课程</small></div>
        <div className="stat-card"><strong>{progress.streak}</strong><small>连续学习天数</small></div>
        <div className="stat-card"><strong>{stats.juniorOneSubjects}</strong><small>初一科目已建档</small></div>
      </section>

      <div className="card-grid two">
        <section className="card form-card" aria-labelledby="sync-title">
          <div className="card-title"><span className="tile-icon"><ArrowRightLeft aria-hidden="true" /></span><div><p className="eyebrow">免费跨设备转移</p><h2 id="sync-title">从 laptop 带到 iPhone</h2></div></div>
          <p className="muted">不需账号：复制资料转移链接，或下载 JSON 备份。链接里的资料不会自动发送到托管服务器，但链接本身没有密码加密；任何取得链接的人都能读取内容，请只在家庭设备之间传递。</p>
          <div className="button-row">
            <button className="button primary" type="button" onClick={copyTransfer}><ClipboardCopy aria-hidden="true" /> 复制转移链接</button>
            <button className="button secondary" type="button" onClick={() => downloadSnapshot(snapshot)}><Download aria-hidden="true" /> 下载备份</button>
            <button className="button secondary" type="button" onClick={() => fileRef.current?.click()}><FileUp aria-hidden="true" /> 导入备份</button>
            <input ref={fileRef} hidden type="file" accept="application/json" onChange={(event) => importFile(event.target.files?.[0])} />
          </div>
          {message ? <div className="feedback success" role="status"><CheckCircle2 aria-hidden="true" /><div><p>{message}</p></div></div> : null}
        </section>

        <section className="card form-card" aria-labelledby="chat-title">
          <div className="card-title"><span className="tile-icon"><MessageCircleQuestion aria-hidden="true" /></span><div><p className="eyebrow">问老师记录</p><h2 id="chat-title">{progress.chatHistory.filter((item) => item.role === 'student').length} 个问题</h2></div></div>
          <label className="toggle-row">
            <span><strong>允许家长查看聊天</strong><small>孩子可在设置中看到这个选择</small></span>
            <input type="checkbox" className="switch" checked={profile.parentCanViewChats} onChange={(event) => updateProfile({ parentCanViewChats: event.target.checked })} />
          </label>
          <div className="button-row">
            <button className="button ghost" type="button" onClick={() => setShowChats(!showChats)} disabled={!profile.parentCanViewChats}>{showChats ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />} {showChats ? '隐藏记录' : '查看最近问题'}</button>
            <button className="button ghost danger-text" type="button" onClick={clearChats}><Trash2 aria-hidden="true" /> 删除所有聊天记录</button>
          </div>
          {showChats && profile.parentCanViewChats ? (
            <ul className="row-list">{progress.chatHistory.filter((item) => item.role === 'student').slice(-8).reverse().map((item) => (
              <li className="list-row static" key={item.id}><span className="row-main"><strong>{item.text}</strong><small>{new Date(item.createdAt).toLocaleString('zh-MY')}</small></span></li>
            ))}</ul>
          ) : null}
        </section>
      </div>

      <section className="card danger-card" aria-labelledby="reset-title">
        <div>
          <h2 id="reset-title">重置学习进度</h2>
          <p className="muted">保留个人资料，但删除得分、掌握度、星星、连续天数与复习队列。此操作不能撤销，建议先下载备份。</p>
        </div>
        <button className="button danger" type="button" onClick={() => { if (window.confirm('确定要删除所有学习进度吗？')) clearProgress(); }}><Trash2 aria-hidden="true" /> 重置进度</button>
      </section>
    </div>
  );
}
