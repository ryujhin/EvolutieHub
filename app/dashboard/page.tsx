'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { supabase } from '@/lib/supabase';
import { Building2, AlertCircle, CheckCircle2, TrendingUp, Clock, ChevronRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';
import Link from 'next/link';

export default function DashboardPage() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalCompanies: 0,
        urgentPendencies: 0,
        openTaxesCount: 0,
        negativeCashCount: 0,
        inssOpen: 0,
        fgtsOpen: 0,
        dasOpen: 0
    });
    const [recentActivities, setRecentActivities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!user) return;

            try {
                const now = new Date().toISOString();

                const [
                    { count: activeCount },
                    { count: negativeCash },
                    { count: openTaxes },
                    { count: overdueTaxes },
                    { count: overdueFees },
                    { count: inssCount },
                    { count: fgtsCount },
                    { count: dasCount },
                    { data: recentTaxes },
                    { data: recentCompanies }
                ] = await Promise.all([
                    supabase.from('companies').select('*', { count: 'exact', head: true }).eq('status', 'ativo'),
                    supabase.from('companies').select('*', { count: 'exact', head: true }).eq('situacao_caixa', 'negativo'),
                    supabase.from('tax_entries').select('*', { count: 'exact', head: true }).eq('status', 'em_aberto').gte('data', now),
                    supabase.from('tax_entries').select('*', { count: 'exact', head: true }).eq('status', 'em_aberto').lt('data', now),
                    supabase.from('fee_entries').select('*', { count: 'exact', head: true }).eq('status', 'em_aberto').lt('data', now),
                    supabase.from('tax_entries').select('*', { count: 'exact', head: true }).eq('tipo', 'inss').eq('status', 'em_aberto').gte('data', now),
                    supabase.from('tax_entries').select('*', { count: 'exact', head: true }).eq('tipo', 'fgts').eq('status', 'em_aberto').gte('data', now),
                    supabase.from('tax_entries').select('*', { count: 'exact', head: true }).eq('tipo', 'simples').eq('status', 'em_aberto').gte('data', now),
                    supabase.from('tax_entries').select('*, companies(nome)').order('created_at', { ascending: false }).limit(5),
                    supabase.from('companies').select('*').order('created_at', { ascending: false }).limit(5)
                ]);

                // Merge and sort activities
                const combined = [
                    ...(recentTaxes || []).map(t => ({ ...t, activityType: 'tax' })),
                    ...(recentCompanies || []).map(c => ({ ...c, activityType: 'company' }))
                ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                    .slice(0, 8);

                setStats({
                    totalCompanies: activeCount || 0,
                    urgentPendencies: (overdueTaxes || 0) + (overdueFees || 0),
                    openTaxesCount: openTaxes || 0,
                    negativeCashCount: negativeCash || 0,
                    inssOpen: inssCount || 0,
                    fgtsOpen: fgtsCount || 0,
                    dasOpen: dasCount || 0
                });

                setRecentActivities(combined);
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user]);

    const mainCards = [
        { title: 'Empresas Ativas', value: stats.totalCompanies, icon: Building2, color: 'emerald' },
        { title: 'Pendências Urgentes', value: stats.urgentPendencies, icon: AlertCircle, color: 'rose' },
        { title: 'Impostos em Aberto', value: stats.openTaxesCount, icon: Clock, color: 'amber' },
        { title: 'Caixa Negativo', value: stats.negativeCashCount, icon: TrendingUp, color: 'sky' },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-12 p-8 lg:p-12 animate-fluid">
            {/* WELCOME SECTION */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
                <div className="space-y-2">
                    <h1 className="text-4xl font-bold text-white tracking-tight">
                        Olá, <span className="text-primary">{user?.nome?.split(' ')[0] || 'Gestor'}</span>
                    </h1>
                    <p className="text-zinc-500 font-medium">Aqui está o panorama geral da sua operação hoje.</p>
                </div>
                <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-zinc-900 border border-white/5 rounded-2xl">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Sincronizado via Supabase</span>
                </div>
            </div>

            {/* KEY METRICS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {mainCards.map((card, i) => (
                    <div key={i} className="group relative">
                        <div className={cn(
                            "absolute -inset-0.5 rounded-[2rem] blur opacity-0 group-hover:opacity-20 transition duration-500 bg-current",
                            `text-${card.color}-500`
                        )} />
                        <Card className="relative h-full bg-[#121217] border-white/5 rounded-[1.8rem] p-8 flex flex-col justify-between hover:border-white/10 transition-all duration-300">
                            <div className="flex items-start justify-between">
                                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">{card.title}</span>
                                <div className={cn("p-2.5 rounded-xl border", `bg-${card.color}-500/10 text-${card.color}-400 border-${card.color}-500/20`)}>
                                    <card.icon size={18} />
                                </div>
                            </div>
                            <div className="mt-8">
                                {loading ? (
                                    <Skeleton className="h-10 w-20 mb-2" />
                                ) : (
                                    <h3 className="text-4xl font-bold text-white tracking-tighter">{card.value}</h3>
                                )}
                                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold text-emerald-500/80 uppercase tracking-widest">
                                    <TrendingUp size={12} />
                                    <span>Estável</span>
                                </div>
                            </div>
                        </Card>
                    </div>
                ))}
            </div>

            {/* SECONDARY GRIDS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* RECENT ACTIVITY - TAKES 2 COLS */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                            Fluxo Recente
                            <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-bold rounded-full border border-primary/20">Ao Vivo</span>
                        </h2>
                        <button className="text-xs font-bold text-zinc-500 hover:text-white transition-colors flex items-center gap-1 group">
                            Visualizar histórico
                            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>

                    <div className="bg-[#121217] border border-white/5 rounded-[2rem] p-4 space-y-2">
                        {loading ? (
                            <div className="space-y-4 p-4">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="flex items-center gap-5 p-2">
                                        <Skeleton className="w-12 h-12 rounded-xl" />
                                        <div className="flex-1 space-y-2">
                                            <Skeleton className="h-4 w-1/3" />
                                            <Skeleton className="h-3 w-1/2" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : !recentActivities.length ? (
                            <div className="p-12 text-center border-2 border-dashed border-white/5 rounded-3xl m-4">
                                <p className="text-zinc-500 font-medium">Nenhuma atividade registrada nas últimas 24h.</p>
                            </div>
                        ) : (
                            recentActivities.map((activity) => (
                                <Link
                                    key={activity.id}
                                    href={activity.activityType === 'company' ? `/empresas` : `/empresas/${activity.company_id}`}
                                    className="flex items-center gap-5 p-4 rounded-2xl hover:bg-white/[0.03] transition-all group cursor-pointer"
                                >
                                    <div className={cn(
                                        "w-12 h-12 rounded-xl flex items-center justify-center border transition-all",
                                        activity.activityType === 'company'
                                            ? "bg-sky-500/10 text-sky-400 border-sky-500/20"
                                            : activity.status === 'pago'
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                    )}>
                                        {activity.activityType === 'company' ? <Building2 size={24} /> : <CheckCircle2 size={24} />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-zinc-200 group-hover:text-white transition-colors truncate">
                                                {activity.activityType === 'company'
                                                    ? 'Expansão de carteira: Nova empresa'
                                                    : `Processamento de ${activity.tipo?.toUpperCase()}`
                                                }
                                            </p>
                                            <div className={cn(
                                                "px-2 py-0.5 rounded text-[9px] font-bold border whitespace-nowrap",
                                                activity.status === 'em_aberto' ? "bg-amber-500/5 text-amber-500 border-amber-500/20" : "bg-emerald-500/5 text-emerald-500 border-emerald-500/20"
                                            )}>
                                                {activity.status === 'em_aberto' ? 'Em espera' : 'Concluído'}
                                            </div>
                                        </div>
                                        <p className="text-xs text-zinc-500 mt-1 truncate">
                                            {activity.activityType === 'company'
                                                ? `${activity.nome} • Registrado com sucesso`
                                                : `${activity.companies?.nome} • Clique para gerenciar`
                                            }
                                        </p>
                                    </div>
                                    <div className="hidden sm:block text-right">
                                        <span className="text-[10px] font-mono font-bold text-zinc-600 block">
                                            {new Date(activity.created_at).toLocaleDateString()}
                                        </span>
                                        <span className="text-[9px] font-bold text-zinc-700 uppercase tracking-tighter">Evento do Sistema</span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                {/* QUICK OVERVIEW - TAKES 1 COL */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-white tracking-tight">Atalhos Fiscais</h2>
                    <div className="grid grid-cols-1 gap-4">
                        {[
                            { name: 'INSS Competência', count: stats.inssOpen, color: 'text-purple-400' },
                            { name: 'FGTS Digital', count: stats.fgtsOpen, color: 'text-sky-400' },
                            { name: 'DAS Nacional', count: stats.dasOpen, color: 'text-amber-400' },
                        ].map((grid, i) => (
                            <Card key={i} className="bg-[#121217]/50 border-white/5 border-dashed rounded-2xl flex items-center justify-between p-6">
                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{grid.name}</span>
                                <div className={cn("text-xl font-bold", grid.color)}>{grid.count}</div>
                            </Card>
                        ))}
                    </div>

                    <div className="p-6 bg-primary/5 border border-primary/10 rounded-[2rem] space-y-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                            <AlertCircle size={20} />
                        </div>
                        <h3 className="text-sm font-bold text-white">Otimização de Fluxo</h3>
                        <p className="text-xs text-zinc-500 leading-relaxed">Você possui {stats.urgentPendencies} pendências que requerem atenção imediata para evitar multas contratuais.</p>
                        <button className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] hover:text-primary-light transition-colors">
                            Verificar agora
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
