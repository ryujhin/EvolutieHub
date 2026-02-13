'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LayoutDashboard, Lock, User } from 'lucide-react';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Map username to email as per existing logic (admin -> admin@evolutie.com)
            const email = username.includes('@') ? username : `${username}@evolutie.com`;

            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message === 'Invalid login credentials'
                ? 'Usuário ou senha inválidos.'
                : 'Erro ao entrar. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full"></div>

            <div className="w-full max-w-md px-6 z-10">
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 bg-gradient-purple rounded-2xl flex items-center justify-center mb-4 shadow-purple-xl">
                        <LayoutDashboard size={32} className="text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-white tracking-tight">Evolutie<span className="text-primary">Hub</span></h1>
                    <p className="text-gray-400 mt-2 font-medium">Faça login para acessar o sistema</p>
                </div>

                <Card className="p-8 border border-white/10 glass">
                    <form onSubmit={handleLogin} className="space-y-6">
                        <Input
                            label="Usuário"
                            placeholder="Digite seu usuário"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            disabled={isLoading}
                        />

                        <Input
                            label="Senha"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={isLoading}
                        />

                        {error && (
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium text-center">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full py-4 text-base"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Entrando...' : 'Entrar no Sistema'}
                        </Button>
                    </form>
                </Card>

                <p className="text-center text-gray-500 text-xs mt-8 uppercase tracking-widest font-bold">
                    © 2026 Evolutie Hub • Gestão Inteligente
                </p>
            </div>
        </div>
    );
}
