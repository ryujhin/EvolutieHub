'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { supabase } from '@/lib/supabase';
import { DbUser } from '@/types';
import { UserPlus, Search, Shield, Mail, Calendar, Key, UserCheck, Edit3, UserCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';
import { Skeleton } from '@/components/ui/Skeleton';
import { Trash2 } from 'lucide-react';

export default function AdminUsersPage() {
    const { user: currentUser, isLoading: authLoading } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();
    const [users, setUsers] = useState<DbUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<DbUser | null>(null);
    const [formData, setFormData] = useState({ nome: '', email: '', role: 'user' as 'admin' | 'user', genero: 'masculino' as 'masculino' | 'feminino', password: '' });

    const fetchUsers = async () => {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .order('nome');

            if (error) throw error;
            setUsers(data || []);
        } catch (err) {
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authLoading) return;

        if (!currentUser || currentUser.role !== 'admin') {
            router.push('/dashboard');
            return;
        }

        fetchUsers();
    }, [currentUser, authLoading, router]);

    const handleSaveUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (editingUser) {
                const { error } = await supabase
                    .from('users')
                    .update({
                        nome: formData.nome,
                        role: formData.role,
                        genero: formData.genero
                    })
                    .eq('id', editingUser.id);
                if (error) {
                    showToast('Erro ao atualizar membro', 'error');
                    throw error;
                }
                showToast('Perfil atualizado com sucesso!');
            } else {
                const { error } = await supabase.from('users').insert([{
                    nome: formData.nome,
                    email: formData.email,
                    role: formData.role,
                    genero: formData.genero,
                    password: formData.password || '123456' // Simple fallback if empty, though required in UI
                }]);
                if (error) {
                    showToast('Erro ao criar membro', 'error');
                    throw error;
                }
                showToast('Novo membro adicionado com sucesso!');
            }
            setIsModalOpen(false);
            setEditingUser(null);
            fetchUsers();
        } catch (err) {
            console.error('Error saving user:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este usuário?')) return;
        setLoading(true);
        try {
            const { error } = await supabase.from('users').delete().eq('id', id);
            if (error) {
                showToast('Erro ao remover membro', 'error');
                throw error;
            }
            showToast('Membro removido da equipe');
            fetchUsers();
        } catch (err) {
            console.error('Error deleting user:', err);
            setLoading(false);
        }
    };

    const openEditModal = (user: DbUser) => {
        setEditingUser(user);
        setFormData({ nome: user.nome, email: user.email, role: user.role, genero: user.genero, password: '' });
        setIsModalOpen(true);
    };

    const filteredUsers = users.filter(u =>
        u.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getRoleTag = (user: DbUser) => {
        if (user.role === 'admin') return { label: 'Administrador', color: 'primary' };
        if (user.genero === 'feminino') return { label: 'Funcionária', color: 'pink' };
        return { label: 'Funcionário', color: 'blue' };
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 p-8 lg:p-12 animate-fluid">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                <div className="space-y-3">
                    <h1 className="text-4xl font-bold text-white tracking-tight">Gestão de Equipe</h1>
                    <p className="text-zinc-500 font-medium">Controle de acessos e perfis de usuários do sistema.</p>
                </div>
                <button
                    className="flex items-center gap-3 px-8 py-3.5 bg-primary hover:bg-primary-light text-white font-bold rounded-2xl transition-all shadow-purple hover:shadow-purple-xl"
                    onClick={() => {
                        setEditingUser(null);
                        setFormData({ nome: '', email: '', role: 'user', genero: 'masculino', password: '' });
                        setIsModalOpen(true);
                    }}
                >
                    <UserPlus size={20} />
                    Novo Membro
                </button>
            </div>

            {/* SEARCH & FILTER BAR */}
            <div className="relative group max-w-2xl">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-primary transition-colors" size={20} />
                <input
                    type="text"
                    placeholder="Filtrar por nome ou endereço de e-mail..."
                    className="w-full pl-14 pr-6 py-4 bg-[#121217] border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all font-medium placeholder:text-zinc-700"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* USER GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                {loading && users.length === 0 ? (
                    [1, 2, 3, 4].map((_, i) => (
                        <div key={i} className="bg-[#121217] border-white/5 rounded-[2rem] p-8 h-40 flex items-center gap-8">
                            <Skeleton className="w-16 h-16 rounded-2xl" />
                            <div className="flex-1 space-y-4">
                                <div className="space-y-2">
                                    <Skeleton className="h-6 w-1/3" />
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                                <Skeleton className="h-4 w-full" />
                            </div>
                        </div>
                    ))
                ) : (
                    filteredUsers.map((user) => {
                        const tag = getRoleTag(user);
                        return (
                            <div key={user.id} className="group relative">
                                <Card className="bg-[#121217] border-white/5 rounded-[2rem] p-8 hover:border-white/10 transition-all duration-300">
                                    <div className="flex items-start gap-8">
                                        <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center text-zinc-500 group-hover:bg-primary/10 group-hover:text-primary transition-all border border-white/5 group-hover:border-primary/20 shrink-0">
                                            <UserCircle2 size={32} strokeWidth={1.5} />
                                        </div>
                                        <div className="flex-1 min-w-0 space-y-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-xl font-bold text-white truncate group-hover:text-primary transition-colors leading-tight">
                                                        {user.nome}
                                                    </h3>
                                                    <span className={cn(
                                                        "px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border",
                                                        `bg-${tag.color}-500/10 text-${tag.color}-400 border-${tag.color}-500/20`
                                                    )}>
                                                        {tag.label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-zinc-500 font-mono text-xs">
                                                    <Mail size={12} className="opacity-40" />
                                                    {user.email}
                                                </div>
                                            </div>

                                            <div className="pt-4 flex items-center justify-between border-t border-white/5">
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                                                    <Calendar size={14} className="opacity-40" />
                                                    Desde {new Date(user.created_at).toLocaleDateString('pt-BR')}
                                                </div>
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        className="p-2.5 text-zinc-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                                                        title="Editar"
                                                    >
                                                        <Edit3 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteUser(user.id)}
                                                        className="p-2.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-400/5 rounded-xl transition-all"
                                                        title="Excluir"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        );
                    })
                )}
            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fluid">
                    <Card className="w-full max-w-lg bg-[#18181b] border-white/10 rounded-[2.5rem] p-10 relative overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)]">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] -mr-32 -mt-32 rounded-full" />

                        <div className="mb-8 space-y-1">
                            <h2 className="text-3xl font-bold text-white tracking-tight">
                                {editingUser ? 'Ajustar Membro' : 'Novo Membro'}
                            </h2>
                            <p className="text-zinc-500 text-sm font-medium">Defina as credenciais e o nível de acesso.</p>
                        </div>

                        <form onSubmit={handleSaveUser} className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Nome de Exibição</label>
                                <input
                                    required
                                    className="w-full px-5 py-4 bg-zinc-900 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/20 transition-all font-medium"
                                    placeholder="Ex: João Silva"
                                    value={formData.nome}
                                    onChange={e => setFormData({ ...formData, nome: e.target.value })}
                                />
                            </div>

                            {!editingUser && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Endereço de E-mail</label>
                                        <input
                                            required
                                            type="email"
                                            className="w-full px-5 py-4 bg-zinc-900 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/20 transition-all font-medium"
                                            placeholder="nome@empresa.com"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Senha de Acesso</label>
                                        <div className="relative">
                                            <input
                                                required
                                                type="password"
                                                className="w-full px-5 py-4 bg-zinc-900 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/20 transition-all font-medium"
                                                placeholder="••••••••"
                                                value={formData.password}
                                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                            />
                                            <Key className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-700" size={18} />
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Gênero</label>
                                    <select
                                        className="w-full px-5 py-4 bg-zinc-900 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium appearance-none"
                                        value={formData.genero}
                                        onChange={e => setFormData({ ...formData, genero: e.target.value as any })}
                                    >
                                        <option value="masculino">Masculino</option>
                                        <option value="feminino">Feminino</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Nível de Acesso</label>
                                    <select
                                        className="w-full px-5 py-4 bg-zinc-900 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium appearance-none"
                                        value={formData.role}
                                        onChange={e => setFormData({ ...formData, role: e.target.value as any })}
                                    >
                                        <option value="user">Colaborador</option>
                                        <option value="admin">Administrador</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 mt-10">
                                <button
                                    type="button"
                                    className="flex-1 px-6 py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold rounded-2xl transition-all border border-white/5"
                                    onClick={() => {
                                        setIsModalOpen(false);
                                        setEditingUser(null);
                                    }}
                                >
                                    Descartar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-3 px-8 py-4 bg-primary hover:bg-primary-light text-white font-bold rounded-2xl transition-all shadow-purple hover:shadow-purple-xl flex items-center justify-center gap-3"
                                    disabled={loading}
                                >
                                    {loading ? 'Sincronizando...' : (editingUser ? 'Atualizar Perfil' : 'Criar Conta')}
                                    {!loading && <ArrowRight size={18} />}
                                </button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
