import { useRef, useState } from 'react';
import { ArrowRightLeft, CheckCircle2, ClipboardCopy, Download, Eye, EyeOff, FileUp, LockKeyhole, MessageCircleQuestion, ShieldCheck, Trash2 } from 'lucide-react';
import { getCurriculumStats } from '../data/curriculum';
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
      <div className="page parent-lock-page"><section className="parent-lock"><span><LockKeyhole /></span><p className="section-label">家长区</p><h1>请输入家长 PIN</h1><p>学习者可自由使用课程；备份、聊天记录和重置功能受 PIN 保护。</p><input value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={6} autoFocus placeholder="4–6 位 PIN" /><button className="button primary" type="button" onClick={() => { if (pin === profile.parentPin) { setUnlocked(true); setMessage(''); } else setMessage('PIN 不正确。'); }}>进入家长区</button>{message ? <span className="form-error">{message}</span> : null}</section></div>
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
      <section className="parent-header"><div><p className="section-label">家长仪表板</p><h1>{profile.name} 的学习概况</h1><p>聚焦覆盖、掌握和学习习惯，不比较其他孩子。</p></div><span className="privacy-shield"><ShieldCheck /><strong>本地优先</strong><small>资料保存在浏览器</small></span></section>
      <section className="parent-summary"><div><strong>{progress.diagnosticCompleted ? `${progress.diagnosticScore}%` : '未完成'}</strong><span>入学能力诊断</span></div><div><strong>{progress.completedLessonIds.length}</strong><span>已完成课程</span></div><div><strong>{progress.streak}</strong><span>连续学习天数</span></div><div><strong>{stats.juniorOneSubjects}</strong><span>初一科目已建档</span></div></section>

      <div className="parent-grid">
        <section className="parent-section sync-section"><div className="section-heading-row"><div><p className="section-label">免费跨设备转移</p><h2>从 laptop 带到 iPhone</h2></div><ArrowRightLeft /></div><p>不需账号：复制资料转移链接，或下载 JSON 备份。链接里的资料不会自动发送到托管服务器，但链接本身没有密码加密；任何取得链接的人都能读取内容，请只在家庭设备之间传递。</p><div className="sync-actions"><button className="button primary" type="button" onClick={copyTransfer}><ClipboardCopy /> 复制转移链接</button><button className="button secondary" type="button" onClick={() => downloadSnapshot(snapshot)}><Download /> 下载备份</button><button className="button secondary" type="button" onClick={() => fileRef.current?.click()}><FileUp /> 导入备份</button><input ref={fileRef} hidden type="file" accept="application/json" onChange={(event) => importFile(event.target.files?.[0])} /></div>{message ? <div className="status-message"><CheckCircle2 /> {message}</div> : null}</section>

        <section className="parent-section chat-privacy"><div className="section-heading-row"><div><p className="section-label">问老师记录</p><h2>{progress.chatHistory.filter((item) => item.role === 'student').length} 个问题</h2></div><MessageCircleQuestion /></div><label className="toggle-row"><span><strong>允许家长查看聊天</strong><small>孩子可在设置中看到这个选择</small></span><input type="checkbox" checked={profile.parentCanViewChats} onChange={(event) => updateProfile({ parentCanViewChats: event.target.checked })} /></label><button className="button ghost" type="button" onClick={() => setShowChats(!showChats)} disabled={!profile.parentCanViewChats}>{showChats ? <EyeOff /> : <Eye />} {showChats ? '隐藏记录' : '查看最近问题'}</button>{showChats && profile.parentCanViewChats ? <div className="parent-chat-list">{progress.chatHistory.filter((item) => item.role === 'student').slice(-8).reverse().map((item) => <p key={item.id}>{item.text}<small>{new Date(item.createdAt).toLocaleString('zh-MY')}</small></p>)}</div> : null}<button className="text-danger" type="button" onClick={clearChats}><Trash2 /> 删除所有聊天记录</button></section>
      </div>

      <section className="parent-section danger-zone"><div><h2>重置学习进度</h2><p>保留个人资料，但删除得分、掌握度、星星、连续天数与复习队列。此操作不能撤销，建议先下载备份。</p></div><button className="button danger" type="button" onClick={() => { if (window.confirm('确定要删除所有学习进度吗？')) clearProgress(); }}><Trash2 /> 重置进度</button></section>
    </div>
  );
}
