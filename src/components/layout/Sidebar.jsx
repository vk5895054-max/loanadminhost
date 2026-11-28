import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  FileCheck2,
  Receipt,
  Layers,
  Landmark,
  Sliders,
  DollarSign,
  Bell,
  BarChart3,
  UserCheck,
  ChevronRight,
  LogOut,
  X,
  Smartphone,
} from 'lucide-react';
import authService from '../../services/authService';
import Logo from '../common/Logo';

const navigationGroups = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'USERS & VERIFICATION',
    items: [
      { label: 'User Management', path: '/users', icon: Users },
      { label: 'KYC Verifications', path: '/kyc', icon: UserCheck },
    ],
  },
  {
    title: 'LENDING & CREDIT',
    items: [
      { label: 'All Loans', path: '/loans', icon: CreditCard },
      { label: 'Loan Applications', path: '/applications', icon: FileCheck2 },
      { label: 'EMI & Repayments', path: '/repayments', icon: Receipt },
    ],
  },
  {
    title: 'PRODUCTS & TRANSACTIONS',
    items: [
      { label: 'Loan Categories', path: '/loan-categories', icon: Layers },
      { label: 'Supported Banks & Logos', path: '/banks', icon: Landmark },
      { label: 'Transactions Ledger', path: '/transactions', icon: DollarSign },
      { label: 'Loan Configuration', path: '/loan-config', icon: Sliders },
      { label: 'App Version Control', path: '/app-config', icon: Smartphone },
    ],
  },
  {
    title: 'COMMUNICATION',
    items: [
      { label: 'Announcements', path: '/notifications', icon: Bell },
    ],
  },
];

export const Sidebar = ({ isMobileOpen, onCloseMobile, isCollapsed }) => {
  const location = useLocation();
  const currentUser = authService.getCurrentUser();

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
        <Logo
          size="md"
          showText={!isCollapsed}
          subtitle="Admin Control"
        />
        {isMobileOpen && (
          <button onClick={onCloseMobile} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 md:hidden">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            {!isCollapsed && (
              <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                {group.title}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={() => onCloseMobile && onCloseMobile()}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 font-semibold shadow-xs'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <Icon
                        size={19}
                        className={isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}
                      />
                      {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                      {!isCollapsed && isActive && (
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/70 shadow-2xs">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
              {currentUser?.name?.charAt(0) || 'A'}
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <p className="text-xs font-bold text-slate-800 truncate">{currentUser?.name || 'Administrator'}</p>
                <p className="text-[11px] text-slate-400 truncate">{currentUser?.email || 'admin@24finance.com'}</p>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <button
              onClick={() => authService.logout()}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block fixed top-0 left-0 bottom-0 z-30 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
