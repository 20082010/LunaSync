/**
 * Menstrual cycle rhythm and prediction calculator
 * Based on the standard clinical calendar rhythm method (Ogino-Knaus rhythm method)
 */

import { Member, PeriodRecord, DayPrediction, CyclePhase, MemberColor } from '../types/cycle';

// Safe date string parser: avoids UTC/local time skew
export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}

export function daysBetween(dateA: Date, dateB: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const d1 = new Date(dateA.getFullYear(), dateA.getMonth(), dateA.getDate()).getTime();
  const d2 = new Date(dateB.getFullYear(), dateB.getMonth(), dateB.getDate()).getTime();
  return Math.round((d2 - d1) / msPerDay);
}

/**
 * Predict cycle state for a member on a target date
 */
export function calculateDayPrediction(
  member: Member,
  records: PeriodRecord[] = [],
  targetDate: string | Date
): DayPrediction {
  const target = typeof targetDate === 'string' ? parseDateString(targetDate) : targetDate;
  const targetStr = formatDateString(target);

  // 1. Check if there is an explicit recorded period
  const actualRecord = records.find(r => {
    if (r.memberId !== member.id) return false;
    const start = parseDateString(r.startDate);
    const end = r.endDate 
      ? parseDateString(r.endDate)
      : addDays(start, member.periodLength - 1);
    return target >= start && target <= end;
  });

  const baseStart = parseDateString(member.lastPeriodDate);
  const diffDays = daysBetween(baseStart, target);
  const cycleLen = Math.max(20, member.cycleLength || 28);
  const periodLen = Math.max(2, member.periodLength || 5);
  const lutealLen = Math.max(10, member.lutealLength || 14);

  // Cycle math: diffDays can be positive or negative
  const cycleIndex = Math.floor(diffDays / cycleLen);
  const currentCycleStartDate = addDays(baseStart, cycleIndex * cycleLen);
  const nextCycleStartDate = addDays(currentCycleStartDate, cycleLen);
  const daysToNext = daysBetween(target, nextCycleStartDate);

  // Day in cycle: 1 to cycleLen
  const dayInCycle = ((diffDays % cycleLen + cycleLen) % cycleLen) + 1;

  // Ovulation day is typically cycleLen - lutealLen (e.g. 28 - 14 = 14)
  const ovulationDay = Math.max(periodLen + 1, cycleLen - lutealLen);
  const ovulationDate = addDays(currentCycleStartDate, ovulationDay - 1);
  const ovulationDateStr = formatDateString(ovulationDate);

  // Fertile window: ovulationDay - 5 to ovulationDay + 4
  const fertileStartDay = Math.max(periodLen + 1, ovulationDay - 5);
  const fertileEndDay = Math.min(cycleLen - 1, ovulationDay + 4);

  let phase: CyclePhase = 'none';
  let phaseName = '日常期';
  let phaseShort = '平稳';
  let pregnancyRisk: 'high' | 'moderate' | 'low' | 'period' = 'low';
  let riskDescription = '受孕概率低';
  let healthTip = '保持规律作息与充足水分。';
  let dayInPeriod: number | undefined = undefined;

  if (actualRecord) {
    phase = 'period';
    phaseName = '月经期 (已记录)';
    phaseShort = '经期';
    pregnancyRisk = 'period';
    riskDescription = '经期中，子宫内膜脱落，受孕率极低，注意卫生';
    healthTip = '注意腹部保暖，温水擦浴，补充温热含铁食物，避免剧烈运动。';
    const recStart = parseDateString(actualRecord.startDate);
    dayInPeriod = daysBetween(recStart, target) + 1;
  } else if (dayInCycle <= periodLen) {
    phase = 'period';
    phaseName = '预测月经期';
    phaseShort = '经期';
    pregnancyRisk = 'period';
    riskDescription = '预计月经来潮期，生理期抵抗力较弱';
    healthTip = '准备经期用品，少食生冷辛辣，舒缓情绪，保证充分睡眠。';
    dayInPeriod = dayInCycle;
  } else if (dayInCycle === ovulationDay) {
    phase = 'ovulation';
    phaseName = '排卵日 (极危险期)';
    phaseShort = '排卵日';
    pregnancyRisk = 'high';
    riskDescription = '卵子排出日，受孕概率达到周期最高峰！';
    healthTip = '受孕几率极高。若备孕请抓住机会；若避孕请务必采取严格屏障避孕措施。';
  } else if (dayInCycle >= fertileStartDay && dayInCycle <= fertileEndDay) {
    phase = 'fertile';
    phaseName = '易孕期 / 危险期';
    phaseShort = '危险期';
    pregnancyRisk = 'high';
    riskDescription = '精子存活期与卵子相遇窗口，受孕几率高！';
    healthTip = '体内雌激素分泌活跃，宫颈粘液清亮拉丝。如无生育计划须格外警惕。';
  } else if (dayInCycle < fertileStartDay) {
    phase = 'safe_pre';
    phaseName = '排卵前安全期';
    phaseShort = '前安全';
    pregnancyRisk = 'moderate';
    riskDescription = '相对安全，但卵泡发育若提前仍可能意外受孕，不可盲目大意';
    healthTip = '卵泡期能量充沛，适合适度运动；安全期并非绝对安全。';
  } else {
    phase = 'safe_post';
    phaseName = '排卵后安全期';
    phaseShort = '后安全';
    pregnancyRisk = 'low';
    riskDescription = '黄体期，卵子已退化失活，医学上属于最可靠的安全期阶段';
    healthTip = '孕激素升高，基础体温微升，可能出现轻度乳房胀或食欲变化，宜清淡饮食。';
  }

  return {
    phase,
    phaseName,
    phaseShort,
    isActualPeriod: !!actualRecord,
    dayInCycle,
    totalCycleDays: cycleLen,
    dayInPeriod,
    pregnancyRisk,
    riskDescription,
    healthTip,
    daysToNextPeriod: daysToNext > 0 ? daysToNext : 0,
    ovulationDate: ovulationDateStr,
    nextPeriodDate: formatDateString(nextCycleStartDate),
  };
}

export interface MonthDayInfo {
  date: Date;
  dateStr: string;
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  dayOfWeek: number; // 0 is Sunday, 1 is Monday ...
}

/**
 * Generate 35-42 days for calendar month grid (Monday first)
 */
export function getMonthDays(year: number, month: number): MonthDayInfo[] {
  const todayStr = formatDateString(new Date());
  
  // First day of target month
  const firstDay = new Date(year, month, 1);
  // Monday is 1, Sunday is 7
  let dayOfWeek = firstDay.getDay();
  if (dayOfWeek === 0) dayOfWeek = 7; // Sunday = 7
  const prevMonthPadding = dayOfWeek - 1; // days to fill from prev month

  const startDate = addDays(firstDay, -prevMonthPadding);
  const days: MonthDayInfo[] = [];

  for (let i = 0; i < 42; i++) {
    const current = addDays(startDate, i);
    const dateStr = formatDateString(current);
    days.push({
      date: current,
      dateStr,
      dayOfMonth: current.getDate(),
      isCurrentMonth: current.getMonth() === month,
      isToday: dateStr === todayStr,
      dayOfWeek: current.getDay(),
    });
  }

  // Trim the last week if the whole 6th row belongs to next month
  const lastWeek = days.slice(35);
  const allNextMonth = lastWeek.every(d => !d.isCurrentMonth);
  return allNextMonth ? days.slice(0, 35) : days;
}

/**
 * Visual styling theme for each member color
 */
export function getMemberColorTheme(color: MemberColor) {
  switch (color) {
    case 'rose':
      return {
        bg: 'bg-rose-50',
        border: 'border-rose-300',
        text: 'text-rose-700',
        accent: 'bg-rose-500',
        lightAccent: 'bg-rose-100',
        ring: 'ring-rose-400',
        badge: 'bg-rose-100 text-rose-800 border-rose-200',
      };
    case 'violet':
      return {
        bg: 'bg-violet-50',
        border: 'border-violet-300',
        text: 'text-violet-700',
        accent: 'bg-violet-500',
        lightAccent: 'bg-violet-100',
        ring: 'ring-violet-400',
        badge: 'bg-violet-100 text-violet-800 border-violet-200',
      };
    case 'emerald':
      return {
        bg: 'bg-emerald-50',
        border: 'border-emerald-300',
        text: 'text-emerald-700',
        accent: 'bg-emerald-500',
        lightAccent: 'bg-emerald-100',
        ring: 'ring-emerald-400',
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      };
    case 'amber':
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-300',
        text: 'text-amber-700',
        accent: 'bg-amber-500',
        lightAccent: 'bg-amber-100',
        ring: 'ring-amber-400',
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
      };
    case 'cyan':
      return {
        bg: 'bg-cyan-50',
        border: 'border-cyan-300',
        text: 'text-cyan-700',
        accent: 'bg-cyan-500',
        lightAccent: 'bg-cyan-100',
        ring: 'ring-cyan-400',
        badge: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      };
    case 'indigo':
      return {
        bg: 'bg-indigo-50',
        border: 'border-indigo-300',
        text: 'text-indigo-700',
        accent: 'bg-indigo-500',
        lightAccent: 'bg-indigo-100',
        ring: 'ring-indigo-400',
        badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      };
    case 'fuchsia':
    default:
      return {
        bg: 'bg-fuchsia-50',
        border: 'border-fuchsia-300',
        text: 'text-fuchsia-700',
        accent: 'bg-fuchsia-500',
        lightAccent: 'bg-fuchsia-100',
        ring: 'ring-fuchsia-400',
        badge: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
      };
  }
}

/**
 * Styling by cycle phase
 */
export function getPhaseStyle(phase: CyclePhase) {
  switch (phase) {
    case 'period':
      return {
        label: '月经期',
        short: '经期',
        icon: '🩸',
        colorClass: 'text-rose-700 bg-rose-50 border-rose-200',
        badgeBg: 'bg-rose-500 text-white',
        dotColor: 'bg-rose-500',
        tagBg: 'bg-rose-100 text-rose-800',
        barColor: 'bg-rose-500',
      };
    case 'ovulation':
      return {
        label: '排卵日',
        short: '排卵',
        icon: '🥚',
        colorClass: 'text-purple-800 bg-purple-100 border-purple-300',
        badgeBg: 'bg-purple-600 text-white',
        dotColor: 'bg-purple-600',
        tagBg: 'bg-purple-100 text-purple-900 font-semibold',
        barColor: 'bg-purple-600',
      };
    case 'fertile':
      return {
        label: '危险期/易孕期',
        short: '易孕',
        icon: '⚡',
        colorClass: 'text-amber-800 bg-amber-50 border-amber-200',
        badgeBg: 'bg-amber-500 text-white',
        dotColor: 'bg-amber-500',
        tagBg: 'bg-amber-100 text-amber-800',
        barColor: 'bg-amber-400',
      };
    case 'safe_pre':
      return {
        label: '排卵前安全期',
        short: '前安全',
        icon: '🌿',
        colorClass: 'text-teal-800 bg-teal-50 border-teal-200',
        badgeBg: 'bg-teal-500 text-white',
        dotColor: 'bg-teal-500',
        tagBg: 'bg-teal-100 text-teal-800',
        barColor: 'bg-teal-400',
      };
    case 'safe_post':
      return {
        label: '排卵后安全期',
        short: '后安全',
        icon: '🍃',
        colorClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        badgeBg: 'bg-emerald-600 text-white',
        dotColor: 'bg-emerald-600',
        tagBg: 'bg-emerald-100 text-emerald-800',
        barColor: 'bg-emerald-500',
      };
    default:
      return {
        label: '平稳期',
        short: '常规',
        icon: '⚪',
        colorClass: 'text-stone-600 bg-stone-50 border-stone-200',
        badgeBg: 'bg-stone-400 text-white',
        dotColor: 'bg-stone-400',
        tagBg: 'bg-stone-100 text-stone-700',
        barColor: 'bg-stone-300',
      };
  }
}

/**
 * Seed realistic default members relative to today's date
 */
export function createInitialSeedData(): { members: Member[]; records: PeriodRecord[] } {
  const today = new Date();
  
  // Member 1: 林晓 (本人) - period recently began, Day 3
  const m1PeriodStart = addDays(today, -2);
  const m1: Member = {
    id: 'mem_1',
    name: '林晓 (自己)',
    relationship: '自己',
    avatarEmoji: '🌸',
    color: 'rose',
    cycleLength: 28,
    periodLength: 5,
    lutealLength: 14,
    lastPeriodDate: formatDateString(m1PeriodStart),
    notes: '周期规律，偶有轻微痛经，经期前2天量稍大。',
    createdAt: Date.now() - 86400000 * 60,
  };

  // Member 2: 周芷晴 (闺蜜/伴侣) - currently in fertile / ovulation window
  const m2PeriodStart = addDays(today, -13);
  const m2: Member = {
    id: 'mem_2',
    name: '周芷晴 (伴侣)',
    relationship: '伴侣',
    avatarEmoji: '🌷',
    color: 'violet',
    cycleLength: 30,
    periodLength: 6,
    lutealLength: 14,
    lastPeriodDate: formatDateString(m2PeriodStart),
    notes: '排卵期体温微升，注意备孕/避孕安全与情绪陪伴。',
    createdAt: Date.now() - 86400000 * 50,
  };

  // Member 3: 陈安娜 (好友/室友) - currently in post-ovulation safe period
  const m3PeriodStart = addDays(today, -20);
  const m3: Member = {
    id: 'mem_3',
    name: '陈安娜 (好友)',
    relationship: '好友',
    avatarEmoji: '✨',
    color: 'emerald',
    cycleLength: 26,
    periodLength: 4,
    lutealLength: 14,
    lastPeriodDate: formatDateString(m3PeriodStart),
    notes: '短周期体质，黄体期注意防疲劳和水肿。',
    createdAt: Date.now() - 86400000 * 40,
  };

  // Historical records
  const records: PeriodRecord[] = [
    {
      id: 'rec_1',
      memberId: 'mem_1',
      startDate: formatDateString(m1PeriodStart),
      endDate: formatDateString(addDays(m1PeriodStart, 4)),
      flow: 'medium',
      painLevel: 1,
      symptoms: ['轻度痛经', '腰部微酸'],
      notes: '第1天轻微腹部坠胀，温水红糖缓解。',
    },
    {
      id: 'rec_0',
      memberId: 'mem_1',
      startDate: formatDateString(addDays(m1PeriodStart, -28)),
      endDate: formatDateString(addDays(m1PeriodStart, -24)),
      flow: 'heavy',
      painLevel: 2,
      symptoms: ['腰酸', '嗜睡'],
      notes: '正常来潮，持续5天。',
    },
    {
      id: 'rec_2',
      memberId: 'mem_2',
      startDate: formatDateString(m2PeriodStart),
      endDate: formatDateString(addDays(m2PeriodStart, 5)),
      flow: 'medium',
      painLevel: 0,
      symptoms: ['情绪平稳'],
      notes: '状态良好。',
    },
    {
      id: 'rec_3',
      memberId: 'mem_3',
      startDate: formatDateString(m3PeriodStart),
      endDate: formatDateString(addDays(m3PeriodStart, 3)),
      flow: 'light',
      painLevel: 1,
      symptoms: ['水肿', '头痛'],
      notes: '4天干净。',
    },
  ];

  return { members: [m1, m2, m3], records };
}
