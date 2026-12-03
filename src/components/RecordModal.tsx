/**
 * LunaSync - Period & Health Symptom Record Modal
 * Log real bleeding dates, flow amount, pain, and symptoms
 */

import React, { useState } from 'react';
import { X, Heart, Check, Plus, AlertCircle } from 'lucide-react';
import { Member, PeriodRecord, FlowLevel, PainLevel } from '../types/cycle';
import { formatDateString } from '../utils/cycleCalculator';

interface RecordModalProps {
  members: Member[];
  initialMemberId?: string;
  initialDate?: string;
  existingRecord?: PeriodRecord | null;
  onSave: (record: Omit<PeriodRecord, 'id'> & { id?: string }, updateLastPeriodBaseline?: boolean) => void;
  onClose: () => void;
}

const COMMON_SYMPTOMS = [
  '轻微腹胀',
  '痛经',
  '腰酸背痛',
  '乳房胀痛',
  '情绪敏感',
  '嗜睡乏力',
  '偏头痛',
  '食欲增加',
  '体温升高',
  '皮肤痘痘',
  '轻度水肿',
];

export const RecordModal: React.FC<RecordModalProps> = ({
  members,
  initialMemberId,
  initialDate,
  existingRecord,
  onSave,
  onClose,
}) => {
  const isEditing = !!existingRecord;
  const todayStr = formatDateString(new Date());

  const [memberId, setMemberId] = useState(
    existingRecord?.memberId || initialMemberId || (members[0]?.id ?? '')
  );
  const [startDate, setStartDate] = useState(
    existingRecord?.startDate || initialDate || todayStr
  );
  const [endDate, setEndDate] = useState(existingRecord?.endDate || '');
  const [flow, setFlow] = useState<FlowLevel>(existingRecord?.flow || 'medium');
  const [painLevel, setPainLevel] = useState<PainLevel>(
    existingRecord?.painLevel !== undefined ? existingRecord.painLevel : 1
  );
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(
    existingRecord?.symptoms || []
  );
  const [notes, setNotes] = useState(existingRecord?.notes || '');
  const [syncBaseline, setSyncBaseline] = useState(true);

  const toggleSymptom = (sym: string) => {
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== sym));
    } else {
      setSelectedSymptoms([...selectedSymptoms, sym]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId) return;

    onSave(
      {
        id: existingRecord?.id,
        memberId,
        startDate,
        endDate: endDate || undefined,
        flow,
        painLevel,
        symptoms: selectedSymptoms,
        notes: notes.trim(),
      },
      syncBaseline
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-stone-50 via-rose-50/20 to-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center font-bold text-sm">
              🩸
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">
                {isEditing ? '编辑经期记录' : '记录月经与身体状况'}
              </h3>
              <p className="text-xs text-stone-600">
                精准记录来潮日期，系统将根据实际数据校准预测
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
          {/* Member Selection */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              记录对象
            </label>
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
              disabled={isEditing}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.avatarEmoji} {m.name} ({m.relationship})
                </option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                开始来潮日期 *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                完全干净日期 (选填)
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                placeholder="若正在进行可先不填"
              />
            </div>
          </div>

          {/* Flow Level */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              经血流量
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'light', label: '轻微/偏少', icon: '💧' },
                { key: 'medium', label: '正常/适中', icon: '🩸' },
                { key: 'heavy', label: '较多/量大', icon: '🌊' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFlow(item.key as FlowLevel)}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                    flow === item.key
                      ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-200 font-semibold'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Pain Level */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              痛经程度
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { level: 0, label: '无痛', color: 'text-emerald-700' },
                { level: 1, label: '轻度', color: 'text-amber-700' },
                { level: 2, label: '中度', color: 'text-rose-600' },
                { level: 3, label: '剧烈', color: 'text-red-700 font-bold' },
              ].map((p) => (
                <button
                  key={p.level}
                  type="button"
                  onClick={() => setPainLevel(p.level as PainLevel)}
                  className={`py-2 px-2 rounded-xl border text-xs font-medium text-center transition-all ${
                    painLevel === p.level
                      ? 'bg-stone-900 text-white border-stone-900 shadow-2xs font-semibold'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Symptoms Multiselect */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              伴随生理反应 / 身体症状
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_SYMPTOMS.map((sym) => {
                const isSelected = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition-colors border ${
                      isSelected
                        ? 'bg-rose-100 text-rose-800 border-rose-300 font-medium'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {sym} {isSelected && '✓'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              备忘与心得记录
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="记录用药、心情或日常饮食变化..."
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>

          {/* Baseline Sync Checkbox */}
          <label className="flex items-center gap-2 cursor-pointer p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-700">
            <input
              type="checkbox"
              checked={syncBaseline}
              onChange={(e) => setSyncBaseline(e.target.checked)}
              className="rounded text-rose-600 focus:ring-rose-500"
            />
            <span>以此来潮日自动校准更新该成员的「基准周期起始日」</span>
          </label>

          {/* Actions */}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-2">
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
              <span>保存记录</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
