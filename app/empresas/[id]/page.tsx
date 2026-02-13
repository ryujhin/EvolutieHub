'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';
import { DbCompany, DbTaxEntry, DbFeeEntry } from '@/types';
import {
    Building2,
    ArrowLeft,
    Edit3,
    FileText,
    DollarSign,
    Calendar,
    ChevronDown,
    MapPin,
    AlertCircle,
    ExternalLink,
    Clock,
    CheckCircle2,
    AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useToast } from '@/contexts/ToastContext';

export default function CompanyDetailsPage() {
    const { id } = useParams();
    const router = useRouter();
    const { showToast } = useToast();
    const [company, setCompany] = useState<DbCompany | null>(null);
    const [taxes, setTaxes] = useState<DbTaxEntry[]>([]);
    const [fees, setFees] = useState<DbFeeEntry[]>([]);
    const [activeTab, setActiveTab] = useState<'taxes' | 'fees'>('taxes');
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(2025);
    const [activePicker, setActivePicker] = useState<{ month: number, type: string } | null>(null);

    const months = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    const taxTypes = [
        { key: 'simples', label: 'Simples Nacional' },
        { key: 'inss', label: 'INSS' },
        { key: 'fgts', label: 'FGTS' }
    ];

    const fetchData = async () => {
        setLoading(true);
        try {
            const [compRes, taxRes, feeRes] = await Promise.all([
                supabase.from('companies').select('*').eq('id', id).single(),
                supabase.from('tax_entries')
                    .select('*')
                    .eq('company_id', id)
                    .eq('ano', selectedYear),
                supabase.from('fee_entries')
                    .select('*')
                    .eq('company_id', id)
                    .eq('ano', selectedYear)
            ]);

            if (compRes.error) throw compRes.error;

            setCompany(compRes.data);
            setTaxes(taxRes.data || []);
            setFees(feeRes.data || []);
        } catch (err) {
            console.error('Error fetching company details:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchData();
    }, [id, selectedYear]);

    const handleUpdateStatus = async (type: string, month: number, status: string) => {
        try {
            if (activeTab === 'taxes') {
                const existing = taxes.find(t => t.tipo === type && t.mes === month);
                if (existing) {
                    const { error } = await supabase.from('tax_entries')
                        .update({ status: status as any })
                        .eq('id', existing.id);
                    if (error) {
                        showToast('Erro ao atualizar status', 'error');
                        throw error;
                    }
                } else {
                    const { error } = await supabase.from('tax_entries')
                        .insert([{
                            company_id: id,
                            tipo: type as any,
                            ano: selectedYear,
                            mes: month,
                            status: status as any
                        }]);
                    if (error) {
                        showToast('Erro ao criar registro', 'error');
                        throw error;
                    }
                }
            } else {
                const existing = fees.find(f => f.mes === month);
                if (existing) {
                    const { error } = await supabase.from('fee_entries')
                        .update({ status: status as any })
                        .eq('id', existing.id);
                    if (error) {
                        showToast('Erro ao atualizar status', 'error');
                        throw error;
                    }
                } else {
                    const { error } = await supabase.from('fee_entries')
                        .insert([{
                            company_id: id,
                            ano: selectedYear,
                            mes: month,
                            status: status as any
                        }]);
                    if (error) {
                        showToast('Erro ao criar registro', 'error');
                        throw error;
                    }
                }
            }
            showToast('Status atualizado com sucesso!');
            setActivePicker(null);
            await fetchData();
        } catch (err) {
            console.error('Error updating status:', err);
        }
    };

    if (loading && !company) return (
        <div className="max-w-7xl mx-auto space-y-8 p-10 animate-pulse">
            <div className="h-8 w-40 bg-white/5 rounded-xl" />
            <div className="h-20 w-full bg-white/5 rounded-2xl" />
            <div className="h-[500px] w-full bg-white/5 rounded-3xl" />
        </div>
    );

    if (!company) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
            <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                <AlertCircle size={40} />
            </div>
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-white tracking-tight">Empresa não identificada</h2>
                <p className="text-zinc-500 max-w-sm mx-auto">Verifique o identificador ou retorne à listagem principal para selecionar outra empresa.</p>
            </div>
            <Button onClick={() => router.push('/empresas')} variant="secondary" className="px-8 h-12 rounded-2xl">
                Voltar à Listagem
            </Button>
        </div>
    );

    const getStatusStyles = (status: string) => {
        switch (status) {
            case 'lançado': return {
                label: 'Pago',
                icon: CheckCircle2,
                color: 'emerald',
                container: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            };
            case 'atrasado': return {
                label: 'Vencido',
                icon: AlertTriangle,
                color: 'rose',
                container: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            };
            case 'em_aberto': return {
                label: 'Pendente',
                icon: Clock,
                color: 'amber',
                container: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            };
            default: return {
                label: 'Não Lançado',
                icon: Clock,
                color: 'zinc',
                container: 'bg-zinc-900/50 text-zinc-500 border-white/5 font-medium'
            };
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 p-8 lg:p-12 animate-fluid">
            {/* ENHANCED TOP NAVIGATION BAR */}
            <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-white/5 pb-10">
                <div className="flex items-start gap-6">
                    <button
                        onClick={() => router.back()}
                        className="group p-3.5 bg-zinc-900 border border-white/5 rounded-2xl hover:bg-zinc-800 hover:border-white/10 transition-all text-zinc-500 hover:text-white mt-1 shadow-sm"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    </button>

                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-4">
                            <h1 className="text-4xl font-bold text-white tracking-tight leading-none">{company.nome}</h1>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-white/5 rounded-xl shadow-inner">
                                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Código</span>
                                <span className="text-xs font-mono font-bold text-primary">
                                    {company.codigo_alterdata ? String(company.codigo_alterdata).substring(0, 5) : '00000'}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-6">
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl border border-white/5 transition-colors hover:bg-white/10">
                                <Calendar size={14} className="text-primary/70" />
                                <span className="text-xs font-mono font-bold text-zinc-400">{selectedYear}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6 self-end lg:self-center">
                    <div className="flex items-center bg-zinc-900/50 p-1.5 rounded-2xl border border-white/5 shadow-inner">
                        {[2024, 2025].map(year => (
                            <button
                                key={year}
                                onClick={() => setSelectedYear(year)}
                                className={cn(
                                    "px-6 py-2 rounded-xl text-xs font-bold transition-all duration-500",
                                    selectedYear === year
                                        ? "bg-primary text-white shadow-purple"
                                        : "text-zinc-500 hover:text-zinc-300"
                                )}
                            >
                                {year}
                            </button>
                        ))}
                    </div>

                    <Link href={`/empresas/${id}/editar`}>
                        <button className="flex items-center gap-2.5 px-7 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white text-sm font-bold transition-all group shadow-sm">
                            <Edit3 size={18} className="text-primary group-hover:scale-110 transition-transform" />
                            Ações
                        </button>
                    </Link>
                </div>
            </header>

            {/* MAIN CONTENT AREA */}
            <main className="space-y-10">
                {/* INTERACTIVE TABS */}
                <nav className="flex items-center gap-2 bg-zinc-900/40 p-1.5 rounded-2xl w-fit border border-white/5">
                    {[
                        { id: 'taxes', label: 'Controle de Impostos', icon: FileText },
                        { id: 'fees', label: 'Gestão de Honorários', icon: DollarSign }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={cn(
                                "flex items-center gap-3 px-6 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300",
                                activeTab === tab.id
                                    ? "bg-primary text-white shadow-purple-xl ring-1 ring-white/10"
                                    : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                            )}
                        >
                            <tab.icon size={18} strokeWidth={2} />
                            {tab.label}
                        </button>
                    ))}
                </nav>

                {/* DYNAMIC GRID CONTAINER */}
                <div className="bg-[#121217] border border-white/5 rounded-[2rem] shadow-2xl relative z-0">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] pointer-events-none" />

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-zinc-900/30">
                                    <th className="pl-10 pr-6 py-6 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-white/5">Fluxo Mensal</th>
                                    {activeTab === 'taxes' ? (
                                        taxTypes.map(t => (
                                            <th key={t.key} className="px-6 py-6 text-xs font-bold text-zinc-500 uppercase tracking-widest text-center border-b border-white/5">{t.label}</th>
                                        ))
                                    ) : (
                                        <th className="px-6 py-6 text-xs font-bold text-zinc-500 uppercase tracking-widest text-center border-b border-white/5">Vencimento da Mensalidade</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.03]">
                                {months.map((m, idx) => {
                                    const monthIndex = idx + 1;
                                    return (
                                        <tr key={m} className="group hover:bg-white/[0.015] transition-all duration-300">
                                            <td className="pl-10 pr-6 py-6 w-1/4">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-xs font-mono font-medium text-zinc-600">{String(monthIndex).padStart(2, '0')}</span>
                                                    <span className="text-base font-semibold text-zinc-200 tracking-tight group-hover:text-white transition-colors">{m}</span>
                                                </div>
                                            </td>

                                            {activeTab === 'taxes' ? (
                                                taxTypes.map((type) => {
                                                    const entry = taxes.find(t => t.tipo === type.key && t.mes === monthIndex);
                                                    const styles = getStatusStyles(entry?.status || '');
                                                    const isPicking = activePicker?.month === monthIndex && activePicker?.type === type.key;

                                                    return (
                                                        <td key={type.key} className="px-6 py-6 relative">
                                                            <div className="max-w-[160px] mx-auto">
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setActivePicker(isPicking ? null : { month: monthIndex, type: type.key });
                                                                    }}
                                                                    className={cn(
                                                                        "w-full h-11 px-5 rounded-2xl border text-[11px] font-bold tracking-wider flex items-center justify-center gap-3 transition-all duration-500",
                                                                        styles.container,
                                                                        isPicking && "ring-2 ring-primary border-primary bg-primary/10 shadow-purple"
                                                                    )}
                                                                >
                                                                    <styles.icon size={14} strokeWidth={2.5} />
                                                                    <span className="truncate uppercase">{styles.label}</span>
                                                                    <ChevronDown size={14} className={cn("ml-auto opacity-40 transition-transform duration-300", isPicking && "rotate-180")} />
                                                                </button>
                                                            </div>

                                                            {isPicking && (
                                                                <div className="absolute top-[80%] left-1/2 -translate-x-1/2 z-[100] w-48 bg-[#18181b] border border-white/10 rounded-2xl p-2 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] animate-fluid">
                                                                    <div className="px-3 py-2 border-b border-white/5 mb-1.5">
                                                                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{m}</p>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        {[
                                                                            { id: 'em_aberto', status: 'em_aberto' },
                                                                            { id: 'lançado', status: 'lançado' },
                                                                            { id: 'atrasado', status: 'atrasado' }
                                                                        ].map((opt) => {
                                                                            const optStyles = getStatusStyles(opt.status);
                                                                            return (
                                                                                <button
                                                                                    key={opt.id}
                                                                                    onClick={(e) => {
                                                                                        e.preventDefault();
                                                                                        e.stopPropagation();
                                                                                        handleUpdateStatus(type.key, monthIndex, opt.status);
                                                                                    }}
                                                                                    className={cn(
                                                                                        "w-full px-4 py-3 rounded-xl text-xs font-bold text-left flex items-center gap-3 transition-all",
                                                                                        entry?.status === opt.status
                                                                                            ? "bg-white/5 text-white"
                                                                                            : "text-zinc-500 hover:text-white hover:bg-zinc-800"
                                                                                    )}
                                                                                >
                                                                                    <div className={cn("w-2 h-2 rounded-full", `bg-${optStyles.color}-500 shadow-[0_0_8px_rgba(0,0,0,0.4)]`)} />
                                                                                    {optStyles.label}
                                                                                </button>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </td>
                                                    );
                                                })
                                            ) : (
                                                <td className="px-6 py-6 relative text-center">
                                                    {(() => {
                                                        const entry = fees.find(f => f.mes === monthIndex);
                                                        const styles = getStatusStyles(entry?.status || '');
                                                        const isPicking = activePicker?.month === monthIndex && activePicker?.type === 'fees';

                                                        return (
                                                            <div className="max-w-[180px] mx-auto">
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setActivePicker(isPicking ? null : { month: monthIndex, type: 'fees' });
                                                                    }}
                                                                    className={cn(
                                                                        "w-full h-11 px-6 rounded-2xl border text-[11px] font-bold tracking-wider flex items-center justify-center gap-3 transition-all duration-500",
                                                                        styles.container,
                                                                        isPicking && "ring-2 ring-emerald-500 border-emerald-500 bg-emerald-500/10 shadow-lg"
                                                                    )}
                                                                >
                                                                    <styles.icon size={14} strokeWidth={2.5} />
                                                                    <span className="truncate uppercase">{styles.label}</span>
                                                                    <ChevronDown size={14} className={cn("ml-auto opacity-40 transition-transform duration-300", isPicking && "rotate-180")} />
                                                                </button>

                                                                {isPicking && (
                                                                    <div className="absolute top-[80%] left-1/2 -translate-x-1/2 z-[100] w-52 bg-[#18181b] border border-white/10 rounded-2xl p-2 shadow-2xl animate-fluid text-left">
                                                                        <div className="px-3 py-2 border-b border-white/5 mb-1.5">
                                                                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{m} • Honorário</p>
                                                                        </div>
                                                                        <div className="space-y-1">
                                                                            {[
                                                                                { id: 'em_aberto', status: 'em_aberto' },
                                                                                { id: 'lançado', status: 'lançado' }
                                                                            ].map((opt) => {
                                                                                const optStyles = getStatusStyles(opt.status);
                                                                                return (
                                                                                    <button
                                                                                        key={opt.id}
                                                                                        onClick={(e) => {
                                                                                            e.preventDefault();
                                                                                            e.stopPropagation();
                                                                                            handleUpdateStatus('fees', monthIndex, opt.status);
                                                                                        }}
                                                                                        className={cn(
                                                                                            "w-full px-4 py-3 rounded-xl text-xs font-bold text-left flex items-center gap-3 transition-all",
                                                                                            entry?.status === opt.status
                                                                                                ? "bg-white/5 text-white"
                                                                                                : "text-zinc-500 hover:text-white hover:bg-zinc-800"
                                                                                        )}
                                                                                    >
                                                                                        <div className={cn("w-2 h-2 rounded-full", `bg-${optStyles.color}-500 shadow-[0_0_8px_rgba(0,0,0,0.4)]`)} />
                                                                                        {optStyles.label}
                                                                                    </button>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })()}
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* VISUAL LEGEND & FOOTER */}
                <footer className="flex flex-col md:flex-row items-center justify-between gap-10 px-6 py-6 border border-white/5 rounded-3xl bg-zinc-900/20 backdrop-blur-sm">
                    <div className="flex flex-wrap items-center gap-10">
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.4)]" />
                            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Pendente</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.4)]" />
                            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Liquidado</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-4 ring-rose-500/10 shadow-[0_0_12px_rgba(244,63,94,0.4)]" />
                            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Vencido</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-6 py-2.5 bg-white/5 rounded-2xl border border-white/10 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                        <ExternalLink size={14} className="text-primary/60" />
                        Acesse para detalhes detalhados
                    </div>
                </footer>
            </main>

            {/* OVERLAY SYSTEM */}
            {activePicker && (
                <div
                    className="fixed inset-0 z-40 bg-black/5 cursor-default backdrop-blur-[1px] transition-all"
                    onClick={() => setActivePicker(null)}
                />
            )}
        </div>
    );
}
