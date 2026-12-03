/**
 * LunaSync - Multi-Person Timeline Comparison (Gantt Chart View)
 * Compares menstrual, fertile, and safe phases across members horizontally
 */

import React, { useState } from 'react';
import { 
  GitCommitVertical, 
  Calendar, 
  Compass, 
  CheckCircle2, 
  ChevronRight, 
  Info,
  Sparkles
} from 'lucide-react';
import { Member, PeriodRecord } from '../types/cycle';
import { 
  calculateDayPrediction, 
  addDays, 
  formatDateString, 
  getMemberColorTheme, 
  getPhaseStyle 
} from '../utils/cycleCalculator';

interface TimelineComparisonProps {
  members: Member[];
  records: PeriodRecord[];
  onSelectDate: (dateStr: string) => void;
}

export const TimelineComparison: React.FC<TimelineComparisonProps> = ({
  members,
  records,
  onSelectDate,
}) => {
  const [timeRangeDays, setTimeRangeDays] = useState<30 | 60>(30);
  const today = new Date();
  const todayStr = formatDateString(today);

  // Generate date array
  const dateList: { date: Date; dateStr: string; dayOfMonth: number; isToday: boolean; isWeekend: boolean }[] = [];
  for (let i = -2; i < timeRangeDays - 2; i++) {
    const d = addDays(today, i);
    const dStr = formatDateString(d);
    dateList.push({
      date: d,
      dateStr: dStr,
      dayOfMonth: d.getDate(),
      isToday: dStr === todayStr,
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
    });
  }

  // Find travel/gathering safe periods where NO ONE is on their period
  const nonPeriodDates = dateList.filter((item) => {
    return members.every((member) => {
      const pred = calculateDayPrediction(member, records, item.dateStr);
      return pred.phase !== 'period';
    });
  });

  return (
    <div className="space-y-6">
      {/* 1. Header & Controls */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <GitCommitVertical className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                多人生理周期横向对比轴
              </h2>
              <p className="text-xs text-stone-600">
                直观比对多人经期重叠、易孕期排斥与出行安排
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-600">对比时间跨度:</span>
            <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200 text-xs">
              <button
                type="button"
                onClick={() => setTimeRangeDays(30)}
                className={`px-3 py-1 rounded font-medium transition-colors ${
                  timeRangeDays === 30 ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                未来 30 天
              </button>
              <button
                type="button"
                onClick={() => setTimeRangeDays(60)}
                className={`px-3 py-1 rounded font-medium transition-colors ${
                  timeRangeDays === 60 ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                未来 60 天
              </button>
            </div>
          </div>
        </div>

        {/* Multi-person synchronization travel insight */}
        <div className="mt-4 p-3.5 bg-gradient-to-r from-emerald-50/70 to-teal-50/50 rounded-xl border border-emerald-200/70 flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-700 leading-relaxed">
            <span className="font-semibold text-emerald-950">全员出行与度假优选窗口：</span>
            在未来的 {timeRangeDays} 天中，共有{' '}
            <strong className="text-emerald-700 font-mono font-bold">
              {nonPeriodDates.length}
            </strong>{' '}
            天全员均非经期。适合安排无负担旅游、游泳、温泉或运动聚会！
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-stone-600 pt-2 border-t border-stone-100">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500 inline-block" />
            <span>月经期 (经血)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-purple-600 inline-block" />
            <span>排卵日 (峰值)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-400 inline-block" />
            <span>危险期 / 易孕期</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500 inline-block" />
            <span>安全期</span>
          </div>
        </div>
      </div>

      {/* 2. Horizontal Gantt Timeline Grid */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5 overflow-hidden">
        <div className="overflow-x-auto pb-4 scrollbar-thin">
          <div className="min-w-[920px]">
            {/* Timeline Header Row (Dates) */}
            <div className="flex border-b border-stone-200 pb-2 mb-3">
              {/* Left sticky member title column */}
              <div className="w-48 shrink-0 text-xs font-bold text-stone-700 uppercase tracking-wider">
                成员 / 周期
              </div>

              {/* Date columns */}
              <div className="flex-1 flex gap-1">
                {dateList.map((item) => (
                  <div
                    key={item.dateStr}
                    onClick={() => onSelectDate(item.dateStr)}
                    className={`flex-1 text-center cursor-pointer group py-1 rounded transition-colors ${
                      item.isToday
                        ? 'bg-rose-100 font-bold text-rose-700'
                        : item.isWeekend
                        ? 'bg-stone-100/60 text-stone-700'
                        : 'text-stone-600 hover:bg-stone-50'
                    }`}
                    title={item.dateStr}
                  >
                    <div className="text-[10px] scale-90 text-stone-600">
                      {item.date.getMonth() + 1}月
                    </div>
                    <div className="text-xs font-mono font-medium">
                      {item.dayOfMonth}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Member Tracks */}
            <div className="space-y-3">
              {members.map((member) => {
                const colorTheme = getMemberColorTheme(member.color);

                return (
                  <div
                    key={member.id}
                    className="flex items-center p-2 rounded-xl bg-stone-50/60 border border-stone-200/70 hover:bg-stone-50 transition-colors"
                  >
                    {/* Left Member Tag */}
                    <div className="w-48 shrink-0 flex items-center gap-2 pr-3">
                      <span className="text-lg">{member.avatarEmoji}</span>
                      <div className="truncate">
                        <div className="text-xs font-bold text-stone-900 truncate">
                          {member.name}
                        </div>
                        <div className="text-[10px] text-stone-600">
                          {member.relationship} · {member.cycleLength}天周期
                        </div>
                      </div>
                    </div>

                    {/* Timeline Segments */}
                    <div className="flex-1 flex gap-1 items-center h-8">
                      {dateList.map((item) => {
                        const pred = calculateDayPrediction(member, records, item.dateStr);
                        const phaseStyle = getPhaseStyle(pred.phase);

                        return (
                          <div
                            key={item.dateStr}
                            onClick={() => onSelectDate(item.dateStr)}
                            className={`flex-1 h-7 rounded cursor-pointer transition-transform hover:scale-110 hover:z-10 flex items-center justify-center text-[10px] text-white font-medium ${phaseStyle.barColor} ${
                              item.isToday ? 'ring-2 ring-stone-900 shadow-sm' : ''
                            }`}
                            title={`${member.name} · ${item.dateStr} · ${pred.phaseName} · ${pred.riskDescription}`}
                          >
                            {pred.phase === 'ovulation' && '🥚'}
                            {pred.phase === 'period' && (pred.dayInPeriod ? pred.dayInPeriod : '•')}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="text-right text-[11px] text-stone-600 mt-2">
          ← 可左右滑动查看更多日期 · 点击任意时间块可查看当日多人完整生理指标 →
        </div>
      </div>
    </div>
  );
};
