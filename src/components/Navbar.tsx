/**
 * LunaSync Top Navigation Bar
 * Follows the 3-Zone Top Bar Contract
 */

import React from 'react';
import { Calendar, User, GitCommitVertical, Settings, Plus, Lock } from 'lucide-react';

export type ActiveTab = 'calendar' | 'single' | 'timeline' | 'settings';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onAddMember: () => void;
  onLock: () => void;
  memberCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onAddMember,
  onLock,
  memberCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single text wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center font-bold text-base shadow-xs">
            🌙
          </div>
          <button 
            type="button"
            onClick={() => onTabChange('calendar')} 
            className="text-lg font-bold tracking-tight text-stone-900 hover:text-rose-600 transition-colors cursor-pointer"
          >
            LunaSync <span className="text-xs font-normal text-stone-600 ml-1">多人经期守护</span>
          </button>
        </div>

        {/* Zone 2: 4 Clean Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-1.5 bg-stone-100/90 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => onTabChange('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === 'calendar'
                ? 'bg-white text-stone-900 shadow-2xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-rose-500" />
            <span>多人生理历</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('single')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === 'single'
                ? 'bg-white text-stone-900 shadow-2xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <User className="w-3.5 h-3.5 text-violet-500" />
            <span>单人档案</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('timeline')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === 'timeline'
                ? 'bg-white text-stone-900 shadow-2xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <GitCommitVertical className="w-3.5 h-3.5 text-amber-500" />
            <span>周期对比轴</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('settings')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === 'settings'
                ? 'bg-white text-stone-900 shadow-2xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-stone-500" />
            <span>科学与设置</span>
          </button>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onAddMember}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors whitespace-nowrap shadow-2xs"
            title="添加新人经期档案"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">添加成员</span>
          </button>

          <button
            type="button"
            onClick={onLock}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg transition-colors border border-stone-200 whitespace-nowrap"
            title="立即锁屏保护"
          >
            <Lock className="w-3.5 h-3.5 text-stone-500" />
            <span className="hidden md:inline">锁屏</span>
          </button>
        </div>
      </div>
    </header>
  );
};
