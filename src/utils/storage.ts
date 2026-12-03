/**
 * Storage and Security utility for LunaSync
 */

import { Member, PeriodRecord, AppSettings } from '../types/cycle';
import { createInitialSeedData } from './cycleCalculator';

const STORAGE_KEYS = {
  MEMBERS: 'luna_members_v1',
  RECORDS: 'luna_records_v1',
  SETTINGS: 'luna_settings_v1',
  SESSION_UNLOCKED: 'luna_session_unlocked_v1',
};

// Default initial access password
export const DEFAULT_ACCESS_PASSWORD = '888888';

export function getStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        passwordHash: parsed.passwordHash || DEFAULT_ACCESS_PASSWORD,
        isLocked: parsed.isLocked !== undefined ? parsed.isLocked : true,
        autoLockMinutes: parsed.autoLockMinutes || 15,
        lastActiveTime: parsed.lastActiveTime || Date.now(),
      };
    }
  } catch (e) {
    console.error('Error reading settings', e);
  }

  const initialSettings: AppSettings = {
    passwordHash: DEFAULT_ACCESS_PASSWORD,
    isLocked: true,
    autoLockMinutes: 15,
    lastActiveTime: Date.now(),
  };
  saveStoredSettings(initialSettings);
  return initialSettings;
}

export function saveStoredSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function verifyPassword(inputPassword: string): boolean {
  const settings = getStoredSettings();
  const currentPassword = settings.passwordHash || DEFAULT_ACCESS_PASSWORD;
  return inputPassword.trim() === currentPassword.trim();
}

export function updatePassword(newPassword: string): boolean {
  if (!newPassword || newPassword.trim().length < 4) {
    return false;
  }
  const settings = getStoredSettings();
  settings.passwordHash = newPassword.trim();
  saveStoredSettings(settings);
  return true;
}

export function isSessionUnlocked(): boolean {
  try {
    const sessionState = sessionStorage.getItem(STORAGE_KEYS.SESSION_UNLOCKED);
    if (sessionState === 'true') {
      const settings = getStoredSettings();
      // Check auto-lock timeout
      if (settings.autoLockMinutes > 0) {
        const inactiveMs = Date.now() - (settings.lastActiveTime || 0);
        if (inactiveMs > settings.autoLockMinutes * 60 * 1000) {
          sessionStorage.removeItem(STORAGE_KEYS.SESSION_UNLOCKED);
          return false;
        }
      }
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function setSessionUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      sessionStorage.setItem(STORAGE_KEYS.SESSION_UNLOCKED, 'true');
      const settings = getStoredSettings();
      settings.lastActiveTime = Date.now();
      saveStoredSettings(settings);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION_UNLOCKED);
    }
  } catch (e) {
    console.error('Failed to set session state', e);
  }
}

export function touchActiveTime(): void {
  try {
    const settings = getStoredSettings();
    settings.lastActiveTime = Date.now();
    saveStoredSettings(settings);
  } catch (e) {
    // ignore
  }
}

export function getStoredMembers(): Member[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEMBERS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to read members', e);
  }

  // First time initialization with seed data
  const { members, records } = createInitialSeedData();
  saveStoredMembers(members);
  saveStoredRecords(records);
  return members;
}

export function saveStoredMembers(members: Member[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  } catch (e) {
    console.error('Failed to save members', e);
  }
}

export function getStoredRecords(): PeriodRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECORDS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to read records', e);
  }

  const { records } = createInitialSeedData();
  saveStoredRecords(records);
  return records;
}

export function saveStoredRecords(records: PeriodRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
  } catch (e) {
    console.error('Failed to save records', e);
  }
}

export function exportDataAsJSON(): string {
  const data = {
    appName: 'LunaSync',
    exportTime: new Date().toISOString(),
    version: '1.0',
    members: getStoredMembers(),
    records: getStoredRecords(),
  };
  return JSON.stringify(data, null, 2);
}

export function importDataFromJSON(jsonString: string): { success: boolean; message: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || !Array.isArray(parsed.members)) {
      return { success: false, message: '导入失败：数据格式不正确，缺少成员列表' };
    }
    saveStoredMembers(parsed.members);
    if (Array.isArray(parsed.records)) {
      saveStoredRecords(parsed.records);
    }
    return { success: true, message: `成功导入 ${parsed.members.length} 位成员记录！` };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'JSON 解析错误';
    return { success: false, message: `解析错误: ${msg}` };
  }
}

export function resetToDemoData(): void {
  const { members, records } = createInitialSeedData();
  saveStoredMembers(members);
  saveStoredRecords(records);
}
