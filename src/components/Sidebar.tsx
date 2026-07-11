import React from 'react';
import { NavLink } from 'react-router-dom';
import { HardDrive, Trash2, Star, User, Menu, X, Cloud } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useStore();

  const navItems = [
    { name: 'Main Directory', path: '/', icon: HardDrive },
    { name: 'Starred', path: '/starred', icon: Star },
    { name: 'Trash', path: '/trash', icon: Trash2 },
    { name: 'My Account', path: '/account', icon: User },
  ];

  return (
    <>
      {/* Mobile Header Toggle */}
      <div className="md:hidden absolute top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-40 w-64 bg-slate-900/50 border-r border-slate-800 transition-transform duration-300 ease-in-out flex flex-col flex-shrink-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-8">
          <div className="text-2xl font-black tracking-tighter text-indigo-500 mb-1">ZETTA</div>
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Cloud Storage</div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors",
                isActive 
                  ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 font-semibold" 
                  : "text-slate-400 hover:bg-slate-800"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
