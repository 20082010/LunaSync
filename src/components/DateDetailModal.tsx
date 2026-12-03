/**
 * LunaSync - Date Detail Modal
 * Detailed inspection of all members' menstrual, safe, and fertile state on a clicked date
 */

import React from 'react';
import { 
  X, 
  Calendar as CalendarIcon, 
  Plus, 
  Activity, 
  ShieldCheck, 
  Sparkles, 
  AlertTriangle,
  Heart
} from 'lucide-react';
import { Member, PeriodRecord } from '../types/cycle';
import { 
  calculateDayPrediction, 
  parseDateString, 
  formatDateString, 
  getMemberColorTheme, 
  getPhaseStyle 
} from '../utils/cycleCalculator';

interface DateDetailModalProps {
  dateStr: string;
  members: Member[];
  records: PeriodRecord[];
  onClose: () => void;
  onAddRecordForMember: (memberId: string, dateStr: string) => void;
}

export const DateDetailModal: React.FC<DateDetailModalProps> = ({
  dateStr,
  members,
  records,
  onClose,
  onAddRecordForMember,
}) => {
  const dateObj = parseDateString(dateStr);
  const weekdayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekday = weekdayNames[dateObj.getDay()];
  const isToday = formatDateString(new Date()) === dateStr;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div 
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-stone-50 via-rose-50/20 to-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold font-mono text-stone-900">
                  {dateStr} {weekday}
                </h3>
                {isToday && (
                  <span className="text-xs bg-rose-600 text-white font-semibold px-2 py-0.5 rounded-full">
                    今日
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600">
                多人生理周期状态综合分析与记录
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Multi-Member List on this date */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="text-xs font-semibold text-stone-600 uppercase tracking-wider">
            全员当日生理状态预测 ({members.length} 人)
          </div>

          <div className="space-y-3">
            {members.map((member) => {
              const pred = calculateDayPrediction(member, records, dateStr);
              const phaseStyle = getPhaseStyle(pred.phase);
              const colorTheme = getMemberColorTheme(member.color);

              return (
                <div
                  key={member.id}
                  className={`p-4 rounded-xl border ${colorTheme.border} ${colorTheme.bg} transition-all`}
                >
                  {/* Top row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{member.avatarEmoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-stone-900">
                            {member.name}
                          </span>
                          <span className="text-xs text-stone-600">
                            ({member.relationship})
                          </span>
                          <span className="text-xs font-mono text-stone-600">
                            周期第 {pred.dayInCycle} 天
                          </span>
                        </div>
                        <div className="text-xs text-stone-600 mt-0.5">
                          {pred.daysToNextPeriod > 0
                            ? `距下次月经来潮还有 ${pred.daysToNextPeriod} 天`
                            : '处于周期交替阶段'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <span className={`text-xs px-2.5 py-1 rounded-md font-semibold ${phaseStyle.badgeBg}`}>
                        {phaseStyle.icon} {pred.phaseName}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddRecordForMember(member.id, dateStr)}
                        className="text-xs px-2.5 py-1 bg-white hover:bg-rose-50 text-rose-700 font-medium rounded-md border border-rose-200 transition-colors flex items-center gap-1 shadow-2xs"
                        title="记录该日经期或身体反应"
                      >
                        <Plus className="w-3 h-3" />
                        <span>记录状态</span>
                      </button>
                    </div>
                  </div>

                  {/* Risk analysis & tip */}
                  <div className="mt-3 pt-2.5 border-t border-stone-200/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="flex items-start gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-stone-800">受孕概率：</span>
                        <span className="text-stone-700">{pred.riskDescription}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-stone-800">阶段建议：</span>
                        <span className="text-stone-700">{pred.healthTip}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clinical Rhythm Guide Footer Note */}
          <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-600 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-stone-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>日历周期推算科学原理说明</span>
            </div>
            <p className="leading-relaxed">
              根据妇产科常用日历节律法（Ogino-Knaus法）：下次月经来潮前约 14 天为排卵日。由于精子在女性生殖道内可存活 3~5 天，卵子排出后可存活 24 小时，因此排卵日前 5 天至后 4 天统称为易孕危险期。除月经期与危险期外的阶段为安全期（排卵后安全期受孕概率比排卵前更为稳定）。
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-100 rounded-xl border border-stone-200 transition-colors shadow-2xs"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};
