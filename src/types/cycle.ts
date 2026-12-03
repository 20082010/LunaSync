/**
 * LunaSync - Menstrual Cycle & Prediction Types
 */

export type MemberColor = 'rose' | 'fuchsia' | 'indigo' | 'emerald' | 'amber' | 'cyan' | 'violet';

export interface Member {
  id: string;
  name: string;
  relationship: string; // 自己, 伴侣, 闺蜜, 室友, 女儿 等
  avatarEmoji: string;
  color: MemberColor;
  cycleLength: number; // 平均周期 (天), 如 28
  periodLength: number; // 经期持续天数, 如 5
  lutealLength: number; // 黄体期天数, 默认 14 天
  lastPeriodDate: string; // YYYY-MM-DD
  notes?: string;
  createdAt: number;
}

export type FlowLevel = 'light' | 'medium' | 'heavy';
export type PainLevel = 0 | 1 | 2 | 3; // 无痛, 轻微, 中度, 剧烈

export interface PeriodRecord {
  id: string;
  memberId: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  flow: FlowLevel;
  painLevel: PainLevel;
  symptoms: string[]; // e.g. ['痛经', '腰酸', '头痛', '水肿', '情绪敏感']
  notes?: string;
}

export type CyclePhase = 
  | 'period'       // 月经期
  | 'safe_pre'     // 排卵前安全期 (卵泡期早中期)
  | 'fertile'      // 易孕期 / 危险期
  | 'ovulation'    // 排卵日
  | 'safe_post'    // 排卵后安全期 (黄体期)
  | 'none';

export type PregnancyRisk = 'high' | 'moderate' | 'low' | 'period';

export interface DayPrediction {
  phase: CyclePhase;
  phaseName: string;
  phaseShort: string;
  isActualPeriod: boolean;
  dayInCycle: number; // 周期第几天
  totalCycleDays: number;
  dayInPeriod?: number; // 经期第几天
  pregnancyRisk: PregnancyRisk;
  riskDescription: string;
  healthTip: string;
  daysToNextPeriod: number;
  ovulationDate: string;
  nextPeriodDate: string;
}

export interface AppSettings {
  passwordHash: string; // hashed or base64 password
  isLocked: boolean;
  autoLockMinutes: number; // 0 for never, or 5, 15, 30
  lastActiveTime: number;
}
