'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Building2,
    CreditCard,
    Users,
    Settings,
    ChevronLeft,
    ChevronRight,
    LogOut,
    UserCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface SidebarProps {
    isCollapsed: boolean;
    toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = React.memo(({ isCollapsed, toggleSidebar }) => {
    const pathname = usePathname();
    const { user, signOut } = useAuth();

    return (
        <aside className={cn(
            "fixed left-0 top-0 h-screen bg-[#121217] border-r border-white/5 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] z-50 flex flex-col shadow-[1px_0_20px_rgba(0,0,0,0.5)]",
            isCollapsed ? "w-24" : "w-72"
        )}>
            {/* LOGO AREA */}
            <div className="h-24 flex items-center justify-center px-7">
                {!isCollapsed && (
                    <div className="flex items-center gap-3 animate-fluid">
                        <div className="w-10 h-10 bg-gradient-purple rounded-xl flex items-center justify-center shadow-purple">
                            <LayoutDashboard size={22} className="text-white" />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-white">Evolutie<span className="text-primary">Hub</span></span>
                    </div>
                )}
                {isCollapsed && (
                    <div className="w-10 h-10 mx-auto bg-gradient-purple rounded-xl flex items-center justify-center shadow-purple">
                        <LayoutDashboard size={20} className="text-white" />
                    </div>
                )}
            </div>

            {/* NAVIGATION MENU */}
            <nav className="flex-1 px-4 mt-4 space-y-1.5 overflow-y-auto no-scrollbar">
                {[
                    { name: 'Dashboard Geral', path: '/dashboard', icon: LayoutDashboard },
                    { name: 'Empresas', path: '/empresas', icon: Building2 },
                    { name: 'Usuários', path: '/usuarios', icon: Users, admin: true },
                ].filter(item => !item.admin || user?.role === 'admin').map((item) => {
                    const isActive = pathname === item.path || (item.path !== '/dashboard' && pathname.startsWith(item.path));
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.path}
                            href={item.path}
                            className={cn(
                                "relative flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group",
                                isActive
                                    ? "bg-primary text-white shadow-purple-xl"
                                    : "text-zinc-500 hover:text-white hover:bg-white/5",
                                isCollapsed && "justify-center px-0 h-14"
                            )}
                        >
                            <Icon size={isCollapsed ? 24 : 20} className={cn("shrink-0", isActive ? "text-white" : "group-hover:text-primary transition-colors")} />
                            {!isCollapsed && (
                                <div className="flex flex-col flex-1 min-w-0">
                                    <span className="font-semibold text-sm tracking-wide truncate">{item.name}</span>
                                </div>
                            )}
                            {isActive && !isCollapsed && (
                                <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* USER PROFILE & LOGOUT */}
            <div className="p-4 mt-auto border-t border-white/5">
                {!isCollapsed && (
                    <div className="mb-4 p-4 bg-zinc-900 shadow-inner rounded-3xl border border-white/5 flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-zinc-500 transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                            <UserCircle2 size={24} />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">Operador</p>
                            <p className="text-sm font-bold text-white truncate">{user?.nome || 'Conectando...'}</p>
                        </div>
                    </div>
                )}

                <button
                    onClick={signOut}
                    className={cn(
                        "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-zinc-500 hover:text-rose-400 hover:bg-rose-400/5 transition-all duration-300",
                        isCollapsed && "justify-center h-14"
                    )}
                >
                    <LogOut size={isCollapsed ? 24 : 20} />
                    {!isCollapsed && <span className="font-bold text-sm tracking-wide">Desconectar</span>}
                </button>
            </div>

            {/* COLLAPSE TOGGLE */}
            <button
                onClick={toggleSidebar}
                className="absolute -right-3 top-10 w-7 h-7 bg-[#121217] text-zinc-400 rounded-full border border-white/10 flex items-center justify-center shadow-2xl hover:text-primary hover:border-primary/50 transition-all z-[60]"
            >
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
        </aside>
    );
});

Sidebar.displayName = 'Sidebar';

export default Sidebar;
