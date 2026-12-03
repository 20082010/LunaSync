/**
 * LunaSync - Multi-Person Menstrual Cycle Management & Prediction System
 * Supports multi-person switching, simultaneous calendar overlay predictions,
 * safe & fertile window forecasting, and privacy password protection.
 */

import React, { useState, useEffect } from 'react';
import { 
  getStoredMembers, 
  saveStoredMembers, 
  getStoredRecords, 
  saveStoredRecords, 
  isSessionUnlocked, 
  setSessionUnlocked, 
  touchActiveTime 
} from './utils/storage';
import { Member, PeriodRecord } from './types/cycle';
import { formatDateString } from './utils/cycleCalculator';

import { LockScreen } from './components/LockScreen';
import { Navbar, ActiveTab } from './components/Navbar';
import { MultiPersonCalendar } from './components/MultiPersonCalendar';
import { SingleMemberView } from './components/SingleMemberView';
import { TimelineComparison } from './components/TimelineComparison';
import { DateDetailModal } from './components/DateDetailModal';
import { MemberModal } from './components/MemberModal';
import { RecordModal } from './components/RecordModal';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  // 1. Password Lock Screen State
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => isSessionUnlocked());

  // 2. Data State
  const [members, setMembers] = useState<Member[]>(() => getStoredMembers());
  const [records, setRecords] = useState<PeriodRecord[]>(() => getStoredRecords());

  // 3. Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');
  const [activeMemberId, setActiveMemberId] = useState<string>(() => members[0]?.id || '');

  // 4. Modal States
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [recordModalConfig, setRecordModalConfig] = useState<{
    initialMemberId?: string;
    initialDate?: string;
    existingRecord?: PeriodRecord | null;
  }>({});

  const [isDateDetailOpen, setIsDateDetailOpen] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => formatDateString(new Date()));

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Sync activeMemberId if members change
  useEffect(() => {
    if (members.length > 0 && !members.some((m) => m.id === activeMemberId)) {
      setActiveMemberId(members[0].id);
    }
  }, [members, activeMemberId]);

  // Touch active time on user interaction
  useEffect(() => {
    if (!isUnlocked) return;
    const handleUserActivity = () => {
      touchActiveTime();
    };
    window.addEventListener('click', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    return () => {
      window.removeEventListener('click', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
    };
  }, [isUnlocked]);

  // Unlock handler
  const handleUnlock = () => {
    setSessionUnlocked(true);
    setIsUnlocked(true);
  };

  // Lock handler
  const handleLock = () => {
    setSessionUnlocked(false);
    setIsUnlocked(false);
  };

  // Open Add Member
  const handleOpenAddMember = () => {
    setEditingMember(null);
    setIsMemberModalOpen(true);
  };

  // Open Edit Member
  const handleOpenEditMember = (member: Member) => {
    setEditingMember(member);
    setIsMemberModalOpen(true);
  };

  // Save Member (Add or Edit)
  const handleSaveMember = (
    memberData: Omit<Member, 'id' | 'createdAt'> & { id?: string }
  ) => {
    let updated: Member[];
    if (memberData.id) {
      // Edit
      updated = members.map((m) =>
        m.id === memberData.id
          ? {
              ...m,
              ...memberData,
            }
          : m
      );
    } else {
      // Create new
      const newMember: Member = {
        ...memberData,
        id: `mem_${Date.now()}`,
        createdAt: Date.now(),
      };
      updated = [...members, newMember];
      setActiveMemberId(newMember.id);
    }

    setMembers(updated);
    saveStoredMembers(updated);
    setIsMemberModalOpen(false);
  };

  // Delete Member
  const handleDeleteMember = (memberId: string) => {
    const updatedMembers = members.filter((m) => m.id !== memberId);
    const updatedRecords = records.filter((r) => r.memberId !== memberId);
    setMembers(updatedMembers);
    setRecords(updatedRecords);
    saveStoredMembers(updatedMembers);
    saveStoredRecords(updatedRecords);
    if (activeMemberId === memberId) {
      setActiveMemberId(updatedMembers[0]?.id || '');
    }
    setIsMemberModalOpen(false);
  };

  // Open Add Record
  const handleOpenAddRecord = (memberId?: string, dateStr?: string) => {
    setRecordModalConfig({
      initialMemberId: memberId || activeMemberId,
      initialDate: dateStr || formatDateString(new Date()),
      existingRecord: null,
    });
    setIsRecordModalOpen(true);
  };

  // Save Record
  const handleSaveRecord = (
    recordData: Omit<PeriodRecord, 'id'> & { id?: string },
    updateLastPeriodBaseline: boolean = true
  ) => {
    let updatedRecords: PeriodRecord[];
    if (recordData.id) {
      updatedRecords = records.map((r) =>
        r.id === recordData.id ? { ...r, ...recordData } : r
      );
    } else {
      const newRecord: PeriodRecord = {
        ...recordData,
        id: `rec_${Date.now()}`,
      };
      updatedRecords = [newRecord, ...records];
    }

    setRecords(updatedRecords);
    saveStoredRecords(updatedRecords);

    // If syncBaseline is true, update the member's lastPeriodDate
    if (updateLastPeriodBaseline) {
      const targetMember = members.find((m) => m.id === recordData.memberId);
      if (targetMember) {
        const updatedMembers = members.map((m) =>
          m.id === targetMember.id
            ? { ...m, lastPeriodDate: recordData.startDate }
            : m
        );
        setMembers(updatedMembers);
        saveStoredMembers(updatedMembers);
      }
    }

    setIsRecordModalOpen(false);
  };

  // Delete Record
  const handleDeleteRecord = (recordId: string) => {
    const updated = records.filter((r) => r.id !== recordId);
    setRecords(updated);
    saveStoredRecords(updated);
  };

  // Date selection click (opens Date Detail Modal)
  const handleSelectDate = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setIsDateDetailOpen(true);
  };

  // Add record from date detail modal
  const handleAddRecordFromDateDetail = (memberId: string, dateStr: string) => {
    setIsDateDetailOpen(false);
    handleOpenAddRecord(memberId, dateStr);
  };

  // Refresh all state on demo data reset or backup restore
  const handleDataReload = () => {
    const m = getStoredMembers();
    const r = getStoredRecords();
    setMembers(m);
    setRecords(r);
    if (m.length > 0) {
      setActiveMemberId(m[0].id);
    }
  };

  // 1. Password Lock View: If not unlocked, display the lock screen
  if (!isUnlocked) {
    return <LockScreen onUnlock={handleUnlock} />;
  }

  // 2. Main App View
  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 flex flex-col font-sans">
      {/* Top Bar Navigation */}
      <Navbar
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'settings') {
            setIsSettingsModalOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onAddMember={handleOpenAddMember}
        onLock={handleLock}
        memberCount={members.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* TAB 1: Multi-Person Calendar (Flagship View) */}
        {activeTab === 'calendar' && (
          <MultiPersonCalendar
            members={members}
            records={records}
            onSelectDate={handleSelectDate}
            onAddRecordForDate={(dateStr, memberId) => handleOpenAddRecord(memberId, dateStr)}
          />
        )}

        {/* TAB 2: Single Member Dedicated View */}
        {activeTab === 'single' && (
          <SingleMemberView
            members={members}
            records={records}
            activeMemberId={activeMemberId}
            onSelectMember={(id) => setActiveMemberId(id)}
            onEditMember={handleOpenEditMember}
            onDeleteMember={handleDeleteMember}
            onAddRecord={(memberId, dateStr) => handleOpenAddRecord(memberId, dateStr)}
            onDeleteRecord={handleDeleteRecord}
            onSelectDate={handleSelectDate}
          />
        )}

        {/* TAB 3: Multi-Person Timeline Comparison (Gantt View) */}
        {activeTab === 'timeline' && (
          <TimelineComparison
            members={members}
            records={records}
            onSelectDate={handleSelectDate}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white/70 py-4 px-6 text-center text-xs text-stone-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            LunaSync 多人经期与健康周期预测系统 · 保护每一位成员的私密健康
          </div>
          <div className="flex items-center gap-4 text-stone-600">
            <span>数据本地存储</span>
            <span>·</span>
            <span>日历节律法预测</span>
            <span>·</span>
            <button
              type="button"
              onClick={() => setIsSettingsModalOpen(true)}
              className="text-stone-700 hover:text-stone-900 underline"
            >
              科学指南与避孕提示
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {isDateDetailOpen && (
        <DateDetailModal
          dateStr={selectedDateStr}
          members={members}
          records={records}
          onClose={() => setIsDateDetailOpen(false)}
          onAddRecordForMember={handleAddRecordFromDateDetail}
        />
      )}

      {isMemberModalOpen && (
        <MemberModal
          member={editingMember}
          onSave={handleSaveMember}
          onDelete={handleDeleteMember}
          onClose={() => setIsMemberModalOpen(false)}
        />
      )}

      {isRecordModalOpen && (
        <RecordModal
          members={members}
          initialMemberId={recordModalConfig.initialMemberId}
          initialDate={recordModalConfig.initialDate}
          existingRecord={recordModalConfig.existingRecord}
          onSave={handleSaveRecord}
          onClose={() => setIsRecordModalOpen(false)}
        />
      )}

      {isSettingsModalOpen && (
        <SettingsModal
          onClose={() => setIsSettingsModalOpen(false)}
          onLockNow={handleLock}
          onDataReset={handleDataReload}
        />
      )}
    </div>
  );
}
