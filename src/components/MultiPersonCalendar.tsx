/**
 * LunaSync - Multi-Person Calendar View
 * Displays menstrual, safe, and fertile predictions for multiple people simultaneously
 */

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Check, 
  Filter,
  Users,
  Sparkles,
  Info
} from 'lucide-react';
import { Member, PeriodRecord } from '../types/cycle';
import { 
  getMonthDays, 
  calculateDayPrediction, 
  formatDateString, 
  getMemberColorTheme, 
  getPhaseStyle 
} from '../utils/cycleCalculator';

interface MultiPersonCalendarProps {
  members: Member[];
  records: PeriodRecord[];
  onSelectDate: (dateStr: string) => void;
  onAddRecordForDate: (dateStr: string, memberId: string) => void;
}

export const MultiPersonCalendar: React.FC<MultiPersonCalendarProps> = ({
  members,
  records,
  onSelectDate,
  onAddRecordForDate,
}) => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-indexed

  // Multi-person visibility toggle (default all selected)
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(
    members.map((m) => m.id)
  );

  // Month navigation
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleJumpToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
  };

  const toggleMember = (memberId: string) => {
    if (selectedMemberIds.includes(memberId)) {
      if (selectedMemberIds.length > 1) {
        setSelectedMemberIds(selectedMemberIds.filter((id) => id !== memberId));
      }
    } else {
      setSelectedMemberIds([...selectedMemberIds, memberId]);
    }
  };

  const selectAllMembers = () => {
    setSelectedMemberIds(members.map((m) => m.id));
  };

  const days = getMonthDays(currentYear, currentMonth);
  const todayStr = formatDateString(today);

  // Active members to display
  const activeMembers = members.filter((m) => selectedMemberIds.includes(m.id));

  return (
    <div className="space-y-6">
      {/* 1. Today Multi-Member Quick Briefing Banner */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                今日多人生理状态汇总
              </h2>
              <p className="text-xs text-stone-600">
                {today.getFullYear()}年{today.getMonth() + 1}月{today.getDate()}日 · 实时同步全员周期
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectDate(todayStr)}
            className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 self-start sm:self-center"
          >
            <span>查看今日详情与记录</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Member cards grid */}
        {members.length === 0 ? (
          <div className="py-6 text-center text-xs text-stone-500 bg-stone-50/60 rounded-xl border border-dashed border-stone-200 mt-3">
            暂无成员档案，请点击右上角「+ 添加成员」开始记录
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            {members.map((member) => {
              const pred = calculateDayPrediction(member, records, todayStr);
              const phaseStyle = getPhaseStyle(pred.phase);
              const colorTheme = getMemberColorTheme(member.color);

              return (
                <div
                  key={member.id}
                  onClick={() => onSelectDate(todayStr)}
                  className={`p-3 rounded-xl border ${colorTheme.border} ${colorTheme.bg} cursor-pointer hover:shadow-2xs transition-all relative overflow-hidden`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg shrink-0">{member.avatarEmoji}</span>
                      <div className="truncate">
                        <div className="text-xs font-bold text-stone-900 truncate">
                          {member.name}
                        </div>
                        <div className="text-[11px] text-stone-600">
                          {member.relationship} · 周期第 {pred.dayInCycle} 天
                        </div>
                      </div>
                    </div>
                    <span className={`text-[11px] px-2 py-0.5 rounded font-medium shrink-0 ${phaseStyle.badgeBg}`}>
                      {phaseStyle.short}
                    </span>
                  </div>

                  <div className="mt-2 text-xs text-stone-700 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-stone-800">
                      {pred.phaseName}
                    </span>
                    <span className="text-[11px] text-stone-600">
                      {pred.daysToNextPeriod > 0
                        ? `距下次来潮 ${pred.daysToNextPeriod} 天`
                        : '周期衔接中'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Calendar Controls & Member Filter Bar */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          {/* Month selector */}
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-stone-900 font-mono tracking-tight flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-rose-500" />
              <span>{currentYear} 年 {currentMonth + 1} 月</span>
            </h2>
            <div className="flex items-center bg-stone-100 rounded-lg p-0.5 border border-stone-200">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-white rounded text-stone-600 hover:text-stone-900 transition-colors"
                title="上一月"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleJumpToToday}
                className="px-2.5 py-1 text-xs font-medium text-stone-700 hover:text-stone-900 hover:bg-white rounded transition-colors"
              >
                回到本月
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-white rounded text-stone-600 hover:text-stone-900 transition-colors"
                title="下一月"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Member filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-xs text-stone-600 flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5" />
              <span>日历同步成员:</span>
            </div>
            {members.map((member) => {
              const isSelected = selectedMemberIds.includes(member.id);
              const colorTheme = getMemberColorTheme(member.color);
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => toggleMember(member.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                    isSelected
                      ? `${colorTheme.bg} ${colorTheme.border} ${colorTheme.text} shadow-2xs font-semibold`
                      : 'bg-stone-50 border-stone-200 text-stone-600 opacity-60 hover:opacity-100'
                  }`}
                >
                  <span className="text-xs">{member.avatarEmoji}</span>
                  <span>{member.name}</span>
                  {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                </button>
              );
            })}
            {selectedMemberIds.length < members.length && (
              <button
                type="button"
                onClick={selectAllMembers}
                className="text-xs text-rose-600 hover:underline px-1 py-1"
              >
                全选
              </button>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-xs text-stone-600">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
              <span className="font-medium text-stone-700">月经期</span>
              <span className="text-[11px] text-stone-600">(经血来潮)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0" />
              <span className="font-medium text-stone-700">排卵日</span>
              <span className="text-[11px] text-stone-600">(最高危险期)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
              <span className="font-medium text-stone-700">危险期/易孕期</span>
              <span className="text-[11px] text-stone-600">(排卵日前5后4天)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
              <span className="font-medium text-stone-700">安全期</span>
              <span className="text-[11px] text-stone-600">(排卵前/后)</span>
            </div>
          </div>
          <div className="text-[11px] text-stone-600 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-stone-600" />
            <span>点击任意日期可查看多人员工/伴侣具体生理评估</span>
          </div>
        </div>

        {/* 3. Calendar Grid */}
        <div className="mt-4 border border-stone-200 rounded-xl overflow-hidden bg-white">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 bg-stone-50 border-b border-stone-200 text-center py-2.5 text-xs font-semibold text-stone-700">
            <div>周一</div>
            <div>周二</div>
            <div>周三</div>
            <div>周四</div>
            <div>周五</div>
            <div className="text-rose-600">周六</div>
            <div className="text-rose-600">周日</div>
          </div>

          {/* Month cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-stone-100">
            {days.map((day) => {
              const isToday = day.isToday;
              const isCurrentMonth = day.isCurrentMonth;

              return (
                <div
                  key={day.dateStr}
                  onClick={() => onSelectDate(day.dateStr)}
                  className={`min-h-[108px] sm:min-h-[116px] p-1.5 sm:p-2 transition-colors cursor-pointer group flex flex-col justify-between ${
                    isCurrentMonth ? 'bg-white hover:bg-rose-50/20' : 'bg-stone-50/60 text-stone-400'
                  } ${isToday ? 'bg-rose-50/40 ring-1 ring-inset ring-rose-300' : ''}`}
                >
                  {/* Top row: day number and today tag */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-medium inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors ${
                        isToday
                          ? 'bg-rose-600 text-white font-bold shadow-2xs'
                          : isCurrentMonth
                          ? 'text-stone-800 group-hover:text-rose-600'
                          : 'text-stone-400'
                      }`}
                    >
                      {day.dayOfMonth}
                    </span>
                    {isToday && (
                      <span className="text-[10px] text-rose-600 font-semibold px-1 bg-rose-100 rounded">
                        今天
                      </span>
                    )}
                  </div>

                  {/* Multi-member prediction stack */}
                  <div className="mt-1 space-y-1 overflow-hidden">
                    {activeMembers.map((member) => {
                      const pred = calculateDayPrediction(member, records, day.dateStr);
                      const phaseStyle = getPhaseStyle(pred.phase);
                      const colorTheme = getMemberColorTheme(member.color);

                      return (
                        <div
                          key={member.id}
                          className={`flex items-center justify-between gap-1 px-1.5 py-0.5 rounded text-[11px] border border-stone-200/50 transition-all ${
                            pred.phase === 'period'
                              ? 'bg-rose-50 text-rose-800 border-rose-200 font-medium'
                              : pred.phase === 'ovulation'
                              ? 'bg-purple-100 text-purple-900 border-purple-300 font-semibold'
                              : pred.phase === 'fertile'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50/70 text-emerald-800 border-emerald-100'
                          }`}
                          title={`${member.name} (${member.relationship}): ${pred.phaseName} - ${pred.riskDescription}`}
                        >
                          {/* Member identifier */}
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-[10px] shrink-0">{member.avatarEmoji}</span>
                            <span className="truncate text-[10px] text-stone-700 font-medium">
                              {member.name.split(' ')[0]}
                            </span>
                          </div>

                          {/* Phase badge */}
                          <div className="flex items-center gap-0.5 shrink-0">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${phaseStyle.dotColor}`}
                            />
                            <span className="text-[10px] scale-95 origin-right">
                              {phaseStyle.short}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Cell footer action hint on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-rose-600 text-right mt-1 font-medium">
                    点击查看详情 →
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
