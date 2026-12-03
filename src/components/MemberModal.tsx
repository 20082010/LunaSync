/**
 * LunaSync - Member Management Modal
 * Add or edit a person's cycle profile
 */

import React, { useState } from 'react';
import { X, UserPlus, Trash2, Check, AlertCircle } from 'lucide-react';
import { Member, MemberColor } from '../types/cycle';
import { formatDateString } from '../utils/cycleCalculator';

interface MemberModalProps {
  member?: Member | null; // null for adding, Member for editing
  onSave: (memberData: Omit<Member, 'id' | 'createdAt'> & { id?: string }) => void;
  onDelete?: (memberId: string) => void;
  onClose: () => void;
}

const EMOJI_OPTIONS = ['🌸', '🌷', '🌺', '🌼', '🍑', '🍓', '✨', '🌙', '🐱', '🦊', '🌿', '🎀'];
const COLOR_OPTIONS: { key: MemberColor; label: string; class: string }[] = [
  { key: 'rose', label: '玫瑰粉', class: 'bg-rose-500' },
  { key: 'violet', label: '香芋紫', class: 'bg-violet-500' },
  { key: 'emerald', label: '薄荷绿', class: 'bg-emerald-500' },
  { key: 'amber', label: '温暖杏', class: 'bg-amber-500' },
  { key: 'cyan', label: '清新蓝', class: 'bg-cyan-500' },
  { key: 'fuchsia', label: '珊瑚玫', class: 'bg-fuchsia-500' },
  { key: 'indigo', label: '暮色靛', class: 'bg-indigo-500' },
];

export const MemberModal: React.FC<MemberModalProps> = ({
  member,
  onSave,
  onDelete,
  onClose,
}) => {
  const isEditing = !!member;
  const todayStr = formatDateString(new Date());

  const [name, setName] = useState(member?.name || '');
  const [relationship, setRelationship] = useState(member?.relationship || '自己');
  const [avatarEmoji, setAvatarEmoji] = useState(member?.avatarEmoji || '🌸');
  const [color, setColor] = useState<MemberColor>(member?.color || 'rose');
  const [cycleLength, setCycleLength] = useState(member?.cycleLength || 28);
  const [periodLength, setPeriodLength] = useState(member?.periodLength || 5);
  const [lutealLength, setLutealLength] = useState(member?.lutealLength || 14);
  const [lastPeriodDate, setLastPeriodDate] = useState(member?.lastPeriodDate || todayStr);
  const [notes, setNotes] = useState(member?.notes || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('请输入姓名或称呼');
      return;
    }
    if (!lastPeriodDate) {
      setErrorMsg('请选择最近一次月经来潮开始日');
      return;
    }

    onSave({
      id: member?.id,
      name: name.trim(),
      relationship,
      avatarEmoji,
      color,
      cycleLength: Number(cycleLength),
      periodLength: Number(periodLength),
      lutealLength: Number(lutealLength),
      lastPeriodDate,
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-stone-50 via-rose-50/20 to-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">
                {isEditing ? '编辑成员经期档案' : '添加新成员经期档案'}
              </h3>
              <p className="text-xs text-stone-600">
                配置周期参数以获得精确的经期与排卵期预测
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Name & Relationship */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                姓名 / 昵称 *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setErrorMsg('');
                  setName(e.target.value);
                }}
                placeholder="例如：林晓、晴晴"
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                与您的关系
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
              >
                <option value="自己">自己</option>
                <option value="伴侣">伴侣</option>
                <option value="闺蜜">闺蜜</option>
                <option value="室友">室友</option>
                <option value="姐妹">姐妹</option>
                <option value="女儿">女儿</option>
                <option value="其他">其他</option>
              </select>
            </div>
          </div>

          {/* Avatar Emoji & Color Theme Selection */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              头像徽章
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatarEmoji(emoji)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all border ${
                    avatarEmoji === emoji
                      ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-300 shadow-2xs scale-105'
                      : 'bg-stone-50 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              专属标记颜色
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setColor(c.key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                    color === c.key
                      ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${c.class}`} />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cycle Parameters */}
          <div className="p-3.5 bg-stone-50/80 rounded-xl border border-stone-200/80 space-y-3">
            <div className="text-xs font-bold text-stone-800">
              生理周期参数设定 (影响预测准确度)
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  平均周期长度 (通常为 21~35 天)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="20"
                    max="50"
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                  />
                  <span className="text-xs text-stone-500 shrink-0">天</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  经期持续天数 (通常为 3~7 天)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="2"
                    max="14"
                    value={periodLength}
                    onChange={(e) => setPeriodLength(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                  />
                  <span className="text-xs text-stone-500 shrink-0">天</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                最近一次月经来潮日 *
              </label>
              <input
                type="date"
                value={lastPeriodDate}
                onChange={(e) => setLastPeriodDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                required
              />
              <p className="text-[11px] text-stone-600 mt-1">
                以此日期为基础基准点，科学推算后续各个月经期、排卵日、危险期与安全期。
              </p>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              备注或健康备忘 (选填)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="例如：经前容易头痛水肿、备孕中、服用维生素等"
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>

          {/* Delete confirmation banner */}
          {showDeleteConfirm && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2 animate-in fade-in duration-150">
              <div className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>确认删除成员 “{member?.name}” 吗？</span>
              </div>
              <p className="text-xs text-rose-700">
                此操作将永久移除该成员档案及其全部历史经期与打卡记录，无法撤销。
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (member?.id && onDelete) {
                      onDelete(member.id);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-2xs transition-colors"
                >
                  确认永久删除
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-lg transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
            {isEditing && onDelete && !showDeleteConfirm && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-2 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>删除此成员</span>
              </button>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-2xs transition-colors flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{isEditing ? '保存修改' : '确认添加'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
