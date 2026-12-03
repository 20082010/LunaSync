/**
 * LunaSync - Settings & Science Knowledge Guide
 * Password management, medical rhythm education, and data backup
 */

import React, { useState } from 'react';
import { 
  X, 
  Lock, 
  KeyRound, 
  ShieldCheck, 
  Download, 
  Upload, 
  RotateCcw, 
  AlertTriangle, 
  Check, 
  BookOpen, 
  HelpCircle,
  Clock
} from 'lucide-react';
import { AppSettings } from '../types/cycle';
import { 
  verifyPassword, 
  updatePassword, 
  getStoredSettings, 
  saveStoredSettings, 
  exportDataAsJSON, 
  importDataFromJSON, 
  resetToDemoData 
} from '../utils/storage';

interface SettingsModalProps {
  onClose: () => void;
  onLockNow: () => void;
  onDataReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  onLockNow,
  onDataReset,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'security' | 'science' | 'data'>('security');
  
  // Password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ text: string; isError: boolean } | null>(null);

  // Settings
  const [settings, setSettings] = useState<AppSettings>(getStoredSettings());
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyPassword(currentPw)) {
      setPwMsg({ text: '当前密码输入错误', isError: true });
      return;
    }
    if (newPw.trim().length < 4) {
      setPwMsg({ text: '新密码至少需 4 位字符', isError: true });
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg({ text: '两次输入的新密码不一致', isError: true });
      return;
    }

    if (updatePassword(newPw)) {
      setPwMsg({ text: '访问密码修改成功！下次进入请使用新密码。', isError: false });
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
    } else {
      setPwMsg({ text: '密码更新失败，请重试', isError: true });
    }
  };

  const handleAutoLockChange = (mins: number) => {
    const updated = { ...settings, autoLockMinutes: mins };
    setSettings(updated);
    saveStoredSettings(updated);
  };

  const handleExportData = () => {
    const jsonStr = exportDataAsJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LunaSync_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = importDataFromJSON(content);
      if (res.success) {
        setImportStatus('✅ ' + res.message);
        onDataReset();
      } else {
        setImportStatus('❌ ' + res.message);
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    if (window.confirm('确定要恢复初始预置的 3 位成员示例数据吗？当前新增的数据将被重置。')) {
      resetToDemoData();
      onDataReset();
      alert('已恢复示例数据！');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-stone-50 via-rose-50/20 to-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center font-bold">
              ⚙️
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">
                系统设置与科学周期科普
              </h3>
              <p className="text-xs text-stone-600">
                安全密码防护 · 生理医学模型 · 本地数据备份
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex border-b border-stone-200 bg-stone-50/80 px-5 pt-2 gap-4">
          <button
            type="button"
            onClick={() => setActiveSubTab('security')}
            className={`pb-2.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeSubTab === 'security'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>访问密码与锁屏</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('science')}
            className={`pb-2.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeSubTab === 'science'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>医学节律原理与避孕警示</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('data')}
            className={`pb-2.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeSubTab === 'data'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>数据备份与管理</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* TAB 1: SECURITY & PASSWORD */}
          {activeSubTab === 'security' && (
            <div className="space-y-5">
              {/* Current lock status & quick lock */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>特定密码访问保护已生效</span>
                  </div>
                  <p className="text-xs text-stone-600 mt-1">
                    当前默认密码为 <strong className="font-mono text-stone-800">888888</strong>，他人未经允许无法查看多人记录。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onLockNow}
                  className="px-3.5 py-1.5 text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors shadow-2xs whitespace-nowrap"
                >
                  立即锁屏
                </button>
              </div>

              {/* Auto lock timeout selector */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-stone-500" />
                  <span>自动锁屏超时设定</span>
                </label>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {[
                    { label: '5 分钟无操作', val: 5 },
                    { label: '15 分钟', val: 15 },
                    { label: '30 分钟', val: 30 },
                    { label: '永不自动锁', val: 0 },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => handleAutoLockChange(item.val)}
                      className={`py-2 px-1 text-center rounded-lg border transition-all ${
                        settings.autoLockMinutes === item.val
                          ? 'bg-stone-900 text-white border-stone-900 font-semibold'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Change Password Form */}
              <form onSubmit={handleChangePassword} className="p-4 border border-stone-200 rounded-xl space-y-3 bg-white">
                <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-rose-500" />
                  <span>修改专属访问密码</span>
                </div>

                {pwMsg && (
                  <div
                    className={`p-2.5 rounded-lg text-xs border ${
                      pwMsg.isError
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {pwMsg.text}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      当前密码
                    </label>
                    <input
                      type="password"
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      placeholder="初始为 888888"
                      className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      新密码
                    </label>
                    <input
                      type="password"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="至少 4 位"
                      className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      确认新密码
                    </label>
                    <input
                      type="password"
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder="再次输入"
                      className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
                  >
                    确认修改密码
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: SCIENCE & CONTRACEPTION KNOWLEDGE */}
          {activeSubTab === 'science' && (
            <div className="space-y-4 text-xs text-stone-700 leading-relaxed">
              {/* Important Contraceptive Warning */}
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200/80 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-900 text-sm">
                    科学避孕与安全期风险警示
                  </h4>
                  <p className="mt-1 text-amber-800">
                    临床医学统计表明，由于女性排卵易受精神压力、环境改变、作息颠倒、疾病或内分泌波动等多种因素影响，日历节律法预测的安全期**并非 100% 绝对安全**。若无怀孕生育计划，务必采用避孕套等可靠的屏障避孕方式，切勿盲目信赖安全期！
                  </p>
                </div>
              </div>

              {/* Phase Breakdown */}
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/50">
                  <div className="font-bold text-rose-900 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>1. 月经期 (行经期，通常 3~7 天)</span>
                  </div>
                  <p className="mt-1 text-stone-600">
                    由于黄体退化、孕激素及雌激素撤退，子宫内膜功能层坏死脱落伴随出血。此阶段女性宫颈口微开，机体免疫力相对低下，应注意私处清洁、避免盆浴与房事、腹部保暖、防寒防凉。
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-teal-200 bg-teal-50/50">
                  <div className="font-bold text-teal-900 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                    <span>2. 排卵前安全期 (前安全期)</span>
                  </div>
                  <p className="mt-1 text-stone-600">
                    从月经干净之日起至易孕危险期开始前的一段时间。卵泡正在逐步募集发育。<strong>特别提醒：</strong>部分女性卵泡发育迅速或情绪激动可能引起提前排卵，加上精子在阴道宫颈可存活长达 3~5 天，因此“前安全期”受孕风险显著高于“后安全期”。
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>3. 排卵日与易孕危险期 (通常 10 天左右)</span>
                  </div>
                  <p className="mt-1 text-stone-600">
                    成熟卵子从卵巢排出。排卵日前 5 天到排卵日后 4 天统称为危险期。宫颈黏液变得清亮、量多且拉丝度高，有利于精子穿透。备孕者在此窗口期同房受孕几率极高；避孕者则须严格防护。
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    <span>4. 排卵后安全期 (后安全期，通常 10~14 天)</span>
                  </div>
                  <p className="mt-1 text-stone-600">
                    排卵日后第 5 天至下次月经来潮前。黄体形成并分泌孕酮，由于卵子排出后 24 小时内若未受精便自行退化溶解，本阶段几乎不可能受孕，因此被称为<strong>相对最可靠的安全期</strong>。
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DATA BACKUP & RESTORE */}
          {activeSubTab === 'data' && (
            <div className="space-y-4">
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-stone-900">
                  本地数据离线导出与迁移
                </div>
                <p className="text-xs text-stone-600">
                  LunaSync 将您的所有成员信息和经期打卡数据完好保存在本地浏览器中。您可以随时导出 JSON 备份文件，或在其他设备上恢复导入。
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleExportData}
                    className="px-4 py-2 text-xs font-medium bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>导出并下载数据备份 (JSON)</span>
                  </button>

                  <label className="px-4 py-2 text-xs font-medium bg-white hover:bg-stone-50 text-stone-700 rounded-lg border border-stone-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>从 JSON 备份文件恢复</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>
                </div>

                {importStatus && (
                  <div className="p-2.5 bg-stone-100 rounded text-xs text-stone-700 font-medium">
                    {importStatus}
                  </div>
                )}
              </div>

              {/* Reset to Demo Data */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-stone-900">
                    恢复系统预置的 3 人示例档案
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5">
                    重置为包含林晓、周芷晴、陈安娜的演示数据
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="px-3.5 py-1.5 text-xs font-medium bg-white hover:bg-stone-100 text-stone-700 rounded-lg border border-stone-300 transition-colors flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>恢复示例</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-100 rounded-xl border border-stone-200 transition-colors shadow-2xs"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
};
