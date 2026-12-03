/**
 * LunaSync - Single Member In-Depth View
 * Detailed cycle statistics, countdowns, health insights, and dedicated calendar
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Edit3, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Activity, 
  HeartHandshake, 
  AlertCircle, 
  Clock, 
  Trash2, 
  ShieldCheck, 
  Smile,
  FileText
} from 'lucide-react';
import { Member, PeriodRecord } from '../types/cycle';
import { 
  calculateDayPrediction, 
  getMonthDays, 
  formatDateString, 
  getMemberColorTheme, 
  getPhaseStyle 
} from '../utils/cycleCalculator';

interface SingleMemberViewProps {
  members: Member[];
  records: PeriodRecord[];
  activeMemberId: string;
  onSelectMember: (memberId: string) => void;
  onEditMember: (member: Member) => void;
  onDeleteMember?: (memberId: string) => void;
  onAddRecord: (memberId: string, dateStr?: string) => void;
  onDeleteRecord: (recordId: string) => void;
  onSelectDate: (dateStr: string) => void;
}

export const SingleMemberView: React.FC<SingleMemberViewProps> = ({
  members,
  records,
  activeMemberId,
  onSelectMember,
  onEditMember,
  onDeleteMember,
  onAddRecord,
  onDeleteRecord,
  onSelectDate,
}) => {
  const currentMember = members.find((m) => m.id === activeMemberId) || members[0];
  const today = new Date();
  const todayStr = formatDateString(today);

  // Month navigation for member's calendar
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [showQuickDeleteConfirm, setShowQuickDeleteConfirm] = useState(false);

  if (!currentMember) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-stone-200">
        <p className="text-stone-500">暂无成员档案，请点击右上角添加成员。</p>
      </div>
    );
  }

  const memberRecords = records
    .filter((r) => r.memberId === currentMember.id)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  const todayPred = calculateDayPrediction(currentMember, records, todayStr);
  const colorTheme = getMemberColorTheme(currentMember.color);
  const phaseStyle = getPhaseStyle(todayPred.phase);
  const calendarDays = getMonthDays(calendarYear, calendarMonth);

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear(calendarYear - 1);
    } else {
      setCalendarMonth(calendarMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear(calendarYear + 1);
    } else {
      setCalendarMonth(calendarMonth + 1);
    }
  };

  const handleJumpToToday = () => {
    setCalendarYear(today.getFullYear());
    setCalendarMonth(today.getMonth());
  };

  return (
    <div className="space-y-6">
      {/* 1. Member Switcher Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {members.map((member) => {
          const isActive = member.id === currentMember.id;
          const theme = getMemberColorTheme(member.color);
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectMember(member.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all border ${
                isActive
                  ? `${theme.bg} ${theme.border} ${theme.text} shadow-2xs font-semibold ring-1 ${theme.ring}`
                  : 'bg-white border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-300'
              }`}
            >
              <span className="text-base">{member.avatarEmoji}</span>
              <div className="text-left">
                <div className="leading-tight">{member.name}</div>
                <div className="text-[10px] text-stone-600">{member.relationship}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 2. Member Status Hero Card */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 bg-gradient-to-r from-stone-50 via-white to-rose-50/20 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left: Avatar & Phase Highlight */}
          <div className="flex items-start sm:items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-2xs border ${colorTheme.border} ${colorTheme.bg}`}>
              {currentMember.avatarEmoji}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-stone-900">
                  {currentMember.name}
                </h2>
                <span className="text-xs text-stone-600">
                  · {currentMember.relationship}
                </span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${phaseStyle.badgeBg}`}>
                  {phaseStyle.icon} {phaseStyle.label}
                </span>
              </div>

              <div className="mt-1 text-xs text-stone-600 flex items-center gap-3 flex-wrap">
                <span>平均周期: <strong className="font-mono text-stone-800">{currentMember.cycleLength}</strong> 天</span>
                <span>经期持续: <strong className="font-mono text-stone-800">{currentMember.periodLength}</strong> 天</span>
                <span>上次来潮: <strong className="font-mono text-stone-800">{currentMember.lastPeriodDate}</strong></span>
              </div>
            </div>
          </div>

          {/* Right: Quick Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onAddRecord(currentMember.id, todayStr)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-2xs transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>记录月经/症状</span>
            </button>
            <button
              type="button"
              onClick={() => onEditMember(currentMember)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white hover:bg-stone-50 text-stone-700 rounded-xl border border-stone-200 transition-colors whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>编辑资料</span>
            </button>

            {onDeleteMember && (
              <>
                {showQuickDeleteConfirm ? (
                  <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-xl text-xs">
                    <span className="text-rose-900 font-medium">确认删除该成员？</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteMember(currentMember.id);
                        setShowQuickDeleteConfirm(false);
                      }}
                      className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded shadow-2xs transition-colors"
                    >
                      确认
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowQuickDeleteConfirm(false)}
                      className="px-1.5 py-0.5 text-stone-600 hover:text-stone-900 transition-colors"
                    >
                      取消
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowQuickDeleteConfirm(true)}
                    className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-stone-200 transition-colors"
                    title={`删除成员 ${currentMember.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Status Metrics Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-stone-100 bg-white">
          <div className="p-4 text-center">
            <div className="text-xs text-stone-600 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>今日周期位置</span>
            </div>
            <div className="mt-1 text-lg font-bold font-mono text-stone-900">
              第 {todayPred.dayInCycle} 天
            </div>
            <div className="text-[11px] text-stone-600 mt-0.5">
              总周期 {todayPred.totalCycleDays} 天
            </div>
          </div>

          <div className="p-4 text-center">
            <div className="text-xs text-stone-600 flex items-center justify-center gap-1">
              <Activity className="w-3.5 h-3.5" />
              <span>受孕概率评估</span>
            </div>
            <div className="mt-1 text-sm font-bold text-stone-900">
              {todayPred.pregnancyRisk === 'high' ? (
                <span className="text-rose-600">极高受孕几率 (危险期)</span>
              ) : todayPred.pregnancyRisk === 'moderate' ? (
                <span className="text-amber-600">中等几率 (前安全期)</span>
              ) : todayPred.pregnancyRisk === 'period' ? (
                <span className="text-rose-500">经期保护 (极低)</span>
              ) : (
                <span className="text-emerald-600">低受孕率 (排卵后安全期)</span>
              )}
            </div>
            <div className="text-[11px] text-stone-600 mt-0.5 truncate px-2">
              {todayPred.riskDescription}
            </div>
          </div>

          <div className="p-4 text-center">
            <div className="text-xs text-stone-600 flex items-center justify-center gap-1">
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>下次月经预测</span>
            </div>
            <div className="mt-1 text-lg font-bold font-mono text-stone-900">
              {todayPred.daysToNextPeriod > 0 ? `${todayPred.daysToNextPeriod} 天后` : '近期来潮'}
            </div>
            <div className="text-[11px] text-stone-600 mt-0.5">
              预计 {todayPred.nextPeriodDate}
            </div>
          </div>

          <div className="p-4 text-center">
            <div className="text-xs text-stone-600 flex items-center justify-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>下个排卵日</span>
            </div>
            <div className="mt-1 text-sm font-bold font-mono text-purple-700">
              {todayPred.ovulationDate}
            </div>
            <div className="text-[11px] text-stone-600 mt-0.5">
              高受孕窗口期
            </div>
          </div>
        </div>

        {/* Doctor Health Tips Banner */}
        <div className="px-5 py-3.5 bg-stone-50/80 border-t border-stone-100 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-700 leading-relaxed">
            <span className="font-semibold text-stone-900">阶段健康与护理建议：</span>
            {todayPred.healthTip}
          </div>
        </div>
      </div>

      {/* 3. Member's Dedicated Month Calendar */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-bold text-stone-900 font-mono tracking-tight flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-rose-500" />
              <span>{calendarYear} 年 {calendarMonth + 1} 月 周期预报</span>
            </h3>
            <div className="flex items-center bg-stone-100 rounded-lg p-0.5 border border-stone-200">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 hover:bg-white rounded text-stone-600 hover:text-stone-900 transition-colors"
                title="上一月"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleJumpToToday}
                className="px-2 py-0.5 text-xs text-stone-700 hover:text-stone-900 hover:bg-white rounded transition-colors"
              >
                今
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 hover:bg-white rounded text-stone-600 hover:text-stone-900 transition-colors"
                title="下一月"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Phase Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>经期</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
              <span>排卵日</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>危险/易孕期</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span>安全期</span>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="mt-4 border border-stone-200 rounded-xl overflow-hidden bg-white">
          <div className="grid grid-cols-7 bg-stone-50 border-b border-stone-200 text-center py-2 text-xs font-semibold text-stone-700">
            <div>一</div>
            <div>二</div>
            <div>三</div>
            <div>四</div>
            <div>五</div>
            <div className="text-rose-600">六</div>
            <div className="text-rose-600">日</div>
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-stone-100">
            {calendarDays.map((day) => {
              const pred = calculateDayPrediction(currentMember, records, day.dateStr);
              const phaseStyle = getPhaseStyle(pred.phase);
              const isToday = day.isToday;
              const isCurrentMonth = day.isCurrentMonth;

              return (
                <div
                  key={day.dateStr}
                  onClick={() => onSelectDate(day.dateStr)}
                  className={`min-h-[88px] sm:min-h-[96px] p-2 flex flex-col justify-between transition-colors cursor-pointer group ${
                    !isCurrentMonth
                      ? 'bg-stone-50/50 text-stone-300'
                      : pred.phase === 'period'
                      ? 'bg-rose-50/40 hover:bg-rose-50/80'
                      : pred.phase === 'ovulation'
                      ? 'bg-purple-50/60 hover:bg-purple-100/70'
                      : pred.phase === 'fertile'
                      ? 'bg-amber-50/40 hover:bg-amber-100/60'
                      : 'bg-emerald-50/20 hover:bg-emerald-50/60'
                  } ${isToday ? 'ring-2 ring-inset ring-rose-400' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono inline-flex items-center justify-center w-5 h-5 rounded-full ${
                        isToday
                          ? 'bg-rose-600 text-white font-bold'
                          : isCurrentMonth
                          ? 'text-stone-800'
                          : 'text-stone-400'
                      }`}
                    >
                      {day.dayOfMonth}
                    </span>
                    <span className="text-[10px] text-stone-600">
                      第{pred.dayInCycle}天
                    </span>
                  </div>

                  {/* Phase tag badge */}
                  <div className="mt-1">
                    <span
                      className={`inline-block text-[11px] px-1.5 py-0.5 rounded font-medium ${
                        pred.phase === 'period'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : pred.phase === 'ovulation'
                          ? 'bg-purple-100 text-purple-900 border border-purple-300 font-bold'
                          : pred.phase === 'fertile'
                          ? 'bg-amber-100 text-amber-900 border border-amber-200'
                          : 'bg-emerald-100/80 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {pred.phaseShort}
                    </span>
                  </div>

                  <div className="text-[10px] text-stone-600 truncate mt-1">
                    {pred.pregnancyRisk === 'high' ? '⚠️ 高受孕率' : pred.pregnancyRisk === 'period' ? '🩸 经期' : '🛡️ 低受孕率'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Historical Period Records List */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-rose-500" />
            <h3 className="text-sm font-bold text-stone-900">
              历史经期与身体记录 ({memberRecords.length} 条)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onAddRecord(currentMember.id)}
            className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>添加历史经期</span>
          </button>
        </div>

        {memberRecords.length === 0 ? (
          <div className="py-8 text-center text-stone-600 text-xs">
            暂无记录。点击上方“记录月经/症状”保存真实来潮记录。
          </div>
        ) : (
          <div className="mt-3 divide-y divide-stone-100">
            {memberRecords.map((record) => (
              <div key={record.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-stone-900">
                      {record.startDate} {record.endDate ? `~ ${record.endDate}` : '(进行中)'}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-medium">
                      经量: {record.flow === 'light' ? '偏少' : record.flow === 'medium' ? '适中' : '偏多'}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                      痛经度: {['无痛', '轻微', '中度', '较重'][record.painLevel]}
                    </span>
                  </div>

                  {record.symptoms && record.symptoms.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {record.symptoms.map((sym, idx) => (
                        <span key={idx} className="text-[11px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                          {sym}
                        </span>
                      ))}
                    </div>
                  )}

                  {record.notes && (
                    <p className="mt-1 text-xs text-stone-600 italic">
                      备注：{record.notes}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteRecord(record.id)}
                  className="text-stone-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                  title="删除该记录"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
