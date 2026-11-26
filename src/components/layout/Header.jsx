import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import authService from '../../services/authService';
import Logo from '../common/Logo';

export const Header = ({ onToggleSidebar, isSidebarCollapsed }) => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20 px-4 md:px-8 flex items-center justify-between transition-all">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Toggle Navigation Menu"
        >
          <Menu size={20} />
        </button>

        {/* When sidebar is collapsed on desktop, surface the brand mark */}
        {isSidebarCollapsed && (
          <div className="hidden md:block">
            <Logo size="sm" showText={true} subtitle="Admin Portal" />
          </div>
        )}

        {/* Mobile brand display */}
        <div className="md:hidden">
          <Logo size="sm" showText={true} subtitle="Admin" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Announcements & Notifications"
        >
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full" />
        </button>

        <div className="h-6 w-px bg-slate-200" />

        <div className="flex items-center gap-2.5 p-1.5 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            {currentUser?.name?.charAt(0) || 'A'}
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-bold text-slate-800 leading-tight">{currentUser?.name || 'Administrator'}</p>
            <p className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider">Super Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
