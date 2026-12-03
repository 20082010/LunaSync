/**
 * LunaSync - Privacy Password Lock Screen
 * Protects health records with PIN / Password
 */

import React, { useState } from 'react';
import { Lock, KeyRound, Eye, EyeOff, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { verifyPassword, DEFAULT_ACCESS_PASSWORD } from '../utils/storage';

interface LockScreenProps {
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!password) {
      setErrorMsg('请输入访问密码');
      triggerShake();
      return;
    }

    if (verifyPassword(password)) {
      setErrorMsg('');
      onUnlock();
    } else {
      setErrorMsg('密码错误，请重试');
      triggerShake();
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleQuickUnlock = () => {
    setPassword(DEFAULT_ACCESS_PASSWORD);
    if (verifyPassword(DEFAULT_ACCESS_PASSWORD)) {
      onUnlock();
    }
  };

  const handleKeyPress = (num: string) => {
    setErrorMsg('');
    if (password.length < 12) {
      setPassword(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setErrorMsg('');
    setPassword(prev => prev.slice(0, -1));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-rose-50/30 to-stone-100 flex flex-col justify-center items-center px-4 py-8">
      {/* Container card */}
      <div 
        className={`w-full max-w-md bg-white/90 backdrop-blur-md rounded-2xl border border-stone-200/80 shadow-xl p-8 transition-transform duration-200 ${
          shake ? 'animate-shake' : ''
        }`}
      >
        {/* App Logo & Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-rose-200/60">
            <Lock className="w-8 h-8 stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 font-sans">
            LunaSync 多人经期守护
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            私密经期管理与多人生理周期预测
          </p>
        </div>

        {/* Privacy Note Badge */}
        <div className="bg-stone-50 border border-stone-200/60 rounded-xl p-3 mb-6 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-600 leading-relaxed">
            <span className="font-semibold text-stone-800">隐私加锁保护：</span>
            本设备健康数据已加密隔离。初始默认访问密码为{' '}
            <span className="font-mono font-bold text-rose-700 bg-rose-50 px-1 py-0.5 rounded border border-rose-200">
              {DEFAULT_ACCESS_PASSWORD}
            </span>
            （进入后可随时自定义更改）。
          </div>
        </div>

        {/* Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
              访问密码
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setErrorMsg('');
                  setPassword(e.target.value);
                }}
                placeholder="请输入 6 位密码"
                className="w-full pl-11 pr-11 py-3 text-center text-lg tracking-widest font-mono bg-stone-50/80 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 transition-all"
                autoFocus
              />
              <KeyRound className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                title={showPassword ? '隐藏密码' : '显示密码'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errorMsg && (
              <p className="text-xs text-rose-600 mt-1.5 text-center font-medium">
                {errorMsg}
              </p>
            )}
          </div>

          {/* Unlock Button */}
          <button
            type="submit"
            className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-medium rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2"
          >
            <span>解锁进入</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Quick Demo Access Button */}
          <button
            type="button"
            onClick={handleQuickUnlock}
            className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>使用默认密码快速解锁 (888888)</span>
          </button>
        </form>

        {/* Numeric Onscreen Keypad for Convenience */}
        <div className="mt-6 pt-5 border-t border-stone-200/70">
          <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKeyPress(digit)}
                className="h-11 rounded-lg bg-stone-50 hover:bg-rose-50 hover:text-rose-700 border border-stone-200 text-stone-800 text-base font-semibold font-mono active:scale-95 transition-all shadow-2xs"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPassword('')}
              className="h-11 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-600 text-xs font-medium active:scale-95 transition-all"
            >
              清空
            </button>
            <button
              type="button"
              onClick={() => handleKeyPress('0')}
              className="h-11 rounded-lg bg-stone-50 hover:bg-rose-50 hover:text-rose-700 border border-stone-200 text-stone-800 text-base font-semibold font-mono active:scale-95 transition-all shadow-2xs"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="h-11 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-600 text-xs font-medium active:scale-95 transition-all"
            >
              回退
            </button>
          </div>
        </div>
      </div>

      {/* Footer reassurance */}
      <div className="mt-6 text-center text-xs text-stone-600">
        所有经期预测数据仅保存在当前浏览器本地 · 绝不上云 · 严格保护健康隐私
      </div>
    </div>
  );
};
