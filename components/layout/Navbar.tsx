'use client';

import React from 'react';
import { Bell, Search, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Navbar: React.FC = React.memo(() => {
    const { user } = useAuth();

    return (
        <header className="h-20 glass border-b border-white/10 sticky top-0 z-40 flex items-center justify-between px-8 mb-8 mt-4 mx-4 rounded-2xl">
            <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-4 py-2 rounded-xl w-96">
                <Search size={18} className="text-gray-500" />
                <input
                    type="text"
                    placeholder="Buscar no sistema..."
                    className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-gray-500"
                />
            </div>

            <div className="flex items-center gap-6">
                <button className="relative text-gray-400 hover:text-primary transition-standard">
                    <Bell size={22} />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full shadow-purple animate-pulse"></span>
                </button>
                <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
                    <div className="text-right">
                        <p className="text-sm font-bold text-white leading-none">{user?.nome}</p>
                        <p className="text-[10px] text-primary font-black uppercase tracking-wider mt-1">{user?.role}</p>
                    </div>
                    <div className="w-10 h-10 bg-gradient-purple rounded-xl flex items-center justify-center text-white font-bold shadow-purple">
                        {user?.nome?.charAt(0)}
                    </div>
                </div>
            </div>
        </header>
    );
});

export default Navbar;
