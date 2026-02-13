'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';
import { DbCompany } from '@/types';
import { Building2, Search, Plus, Filter, MoreVertical, ExternalLink, ArrowRight, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

export default function CompaniesPage() {
    const { user, isLoading: authLoading } = useAuth();
    const [companies, setCompanies] = useState<DbCompany[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCompanies = async () => {
            if (!user) return;

            try {
                const { data, error } = await supabase
                    .from('companies')
                    .select('*')
                    .order('nome');

                if (error) throw error;
                setCompanies(data || []);
            } catch (err) {
                console.error('Error fetching companies:', err);
            } finally {
                setLoading(false);
            }
        };

        if (!authLoading) {
            fetchCompanies();
        }
    }, [user, authLoading]);

    const [filterSituação, setFilterSituação] = useState<'todos' | 'positivo' | 'negativo'>('todos');
    const [filterConciliacao, setFilterConciliacao] = useState<'todos' | 'sim' | 'não'>('todos');

    const filteredCompanies = companies.filter(c => {
        const matchesSearch = c.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.cnpj.includes(searchTerm) ||
            c.codigo_alterdata?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesSituacao = filterSituação === 'todos' || c.situacao_caixa === filterSituação;

        const matchesConciliacao = filterConciliacao === 'todos' ||
            (filterConciliacao === 'sim' ? c.conciliacao_bancaria : !c.conciliacao_bancaria);

        return matchesSearch && matchesSituacao && matchesConciliacao;
    });

    return (
        <div className="max-w-7xl mx-auto space-y-12 p-8 lg:p-12 animate-fluid">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                <div className="space-y-3">
                    <h1 className="text-4xl font-bold text-white tracking-tight">Ecossistema de Empresas</h1>
                    <p className="text-zinc-500 font-medium">Gerencie sua carteira de clientes e monitoramento de impostos.</p>
                </div>
                <Link href="/empresas/nova">
                    <button className="flex items-center gap-3 px-8 py-3.5 bg-primary hover:bg-primary-light text-white font-bold rounded-2xl transition-all shadow-purple hover:shadow-purple-xl">
                        <Plus size={20} />
                        Adicionar Empresa
                    </button>
                </Link>
            </div>

            {/* SEARCH & FILTERS */}
            <div className="flex flex-col md:flex-row gap-6">
                <div className="relative group flex-1">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-primary transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Pesquisar por razão social, CNPJ ou código Alterdata..."
                        className="w-full pl-14 pr-6 py-4 bg-[#121217] border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium placeholder:text-zinc-700"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <select
                        value={filterSituação}
                        onChange={(e) => setFilterSituação(e.target.value as any)}
                        className="px-6 py-4 bg-zinc-900 border border-white/5 rounded-2xl text-zinc-400 hover:text-white transition-all font-bold text-sm outline-none appearance-none cursor-pointer"
                    >
                        <option value="todos">Todas as Situações</option>
                        <option value="positivo">Caixa Positivo</option>
                        <option value="negativo">Caixa Negativo</option>
                    </select>

                    <select
                        value={filterConciliacao}
                        onChange={(e) => setFilterConciliacao(e.target.value as any)}
                        className="px-6 py-4 bg-zinc-900 border border-white/5 rounded-2xl text-zinc-400 hover:text-white transition-all font-bold text-sm outline-none appearance-none cursor-pointer"
                    >
                        <option value="todos">Conciliação (Todas)</option>
                        <option value="sim">Com Conciliação</option>
                        <option value="não">Sem Conciliação</option>
                    </select>
                </div>
            </div>

            {/* COMPANIES GRID */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3, 4, 5, 6].map((_, i) => (
                        <div key={i} className="bg-[#121217] border-white/5 rounded-[2rem] p-8 h-48 space-y-6">
                            <div className="flex items-start justify-between">
                                <Skeleton className="w-14 h-14 rounded-2xl" />
                                <Skeleton className="w-8 h-8 rounded-lg" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-3 w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredCompanies.map((company) => (
                        <Link key={company.id} href={`/empresas/${company.id}`} className="group">
                            <Card className="bg-[#121217] border-white/5 rounded-[2rem] p-8 hover:border-white/10 transition-all duration-300 h-full flex flex-col justify-between shadow-lg group-hover:shadow-2xl group-hover:-translate-y-1">
                                <div>
                                    <div className="flex items-start justify-between mb-6">
                                        <div className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center text-zinc-500 group-hover:bg-primary/10 group-hover:text-primary transition-all border border-white/5 group-hover:border-primary/20">
                                            <Building2 size={28} strokeWidth={1.5} />
                                        </div>
                                        <button className="p-2 text-zinc-700 hover:text-white transition-colors">
                                            <MoreVertical size={20} />
                                        </button>
                                    </div>

                                    <div className="space-y-1">
                                        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors truncate tracking-tight">
                                            {company.nome}
                                        </h3>
                                        <p className="text-xs font-mono text-zinc-500 tracking-wider uppercase">{company.cnpj || 'CNPJ não informado'}</p>
                                    </div>

                                    <div className="mt-6 flex flex-wrap gap-2">
                                        {company.codigo_alterdata && (
                                            <span className="px-3 py-1 rounded-full bg-white/5 text-[9px] font-bold text-zinc-400 uppercase tracking-widest border border-white/5">
                                                ID: {company.codigo_alterdata}
                                            </span>
                                        )}
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border",
                                            company.situacao_caixa === 'positivo'
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                        )}>
                                            {company.situacao_caixa === 'positivo' ? 'Caixa Positivo' : 'Caixa Negativo'}
                                        </span>
                                        {company.conciliacao_bancaria && (
                                            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border-blue-500/20 text-[9px] font-bold uppercase tracking-widest">
                                                Conciliado
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-end overflow-hidden">
                                    <div className="flex items-center gap-2 bg-primary/10 text-primary h-10 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-500 shadow-purple-sm group-hover:bg-primary group-hover:text-white max-w-[40px] group-hover:max-w-[200px] overflow-hidden whitespace-nowrap">
                                        <ArrowRight size={14} className="min-w-[14px]" />
                                        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                                            Gerenciar Empresa
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))}

                    {filteredCompanies.length === 0 && (
                        <div className="col-span-full py-24 text-center bg-[#121217] rounded-[3rem] border-2 border-dashed border-white/5">
                            <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-700">
                                <Building2 size={40} />
                            </div>
                            <h3 className="text-2xl font-bold text-white tracking-tight">Nenhuma empresa mapeada</h3>
                            <p className="text-zinc-500 mt-2 max-w-sm mx-auto">Não encontramos resultados para sua busca atual. Tente redefinir os filtros ou adicione uma nova empresa.</p>
                            <Link href="/empresas/nova">
                                <button className="mt-8 px-8 py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl transition-all border border-white/10">
                                    Cadastrar Nova Empresa
                                </button>
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
