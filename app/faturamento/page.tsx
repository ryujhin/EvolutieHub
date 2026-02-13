'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CreditCard, Download, Receipt, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';

export default function BillingPage() {
    const stats = [
        { title: 'Receita Total', value: 'R$ 45.230,00', icon: TrendingUp, color: 'text-green-400', trend: '+12.5%' },
        { title: 'Inadimplência', value: 'R$ 2.450,00', icon: ArrowDownRight, color: 'text-red-400', trend: '-2.1%' },
        { title: 'Previsão Próximo Mês', value: 'R$ 51.000,00', icon: ArrowUpRight, color: 'text-blue-400', trend: '+15.0%' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Faturamento & Cobrança</h1>
                <p className="text-gray-400 mt-2">Acompanhe a saúde financeira e honorários das empresas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, i) => (
                    <Card key={i} className="group hover:border-primary/50 hover:shadow-purple transition-all duration-300">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                                <h3 className="text-2xl font-bold text-white mt-2">{stat.value}</h3>
                                <span className={`text-xs font-bold ${stat.color} mt-2 inline-block`}>{stat.trend} em relação ao mês anterior</span>
                            </div>
                            <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-primary">
                                <stat.icon size={20} />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <Card>
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-xl font-bold text-white flex items-center gap-3">
                        <Receipt className="text-primary" />
                        Lançamentos de Honorários
                    </h2>
                    <div className="flex gap-2">
                        <Button variant="secondary" size="sm" className="gap-2">
                            <Download size={16} />
                            Exportar
                        </Button>
                        <Button size="sm" className="gap-2">
                            <CreditCard size={16} />
                            Gerar Cobranças
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left border-b border-white/10 text-xs font-bold text-gray-500 uppercase tracking-widest">
                                <th className="pb-4 px-4">Empresa</th>
                                <th className="pb-4 px-4">Vencimento</th>
                                <th className="pb-4 px-4">Status</th>
                                <th className="pb-4 px-4 text-right">Valor</th>
                                <th className="pb-4 px-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {[1, 2, 3, 4, 5].map((_, i) => (
                                <tr key={i} className="text-sm group hover:bg-white/5 transition-standard">
                                    <td className="py-4 px-4">
                                        <p className="font-bold text-white">Padaria do Teste Ltda</p>
                                        <p className="text-xs text-gray-500">CNPJ: 11.111.111/0001-00</p>
                                    </td>
                                    <td className="py-4 px-4 text-gray-400">
                                        10/Fev/2026
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${i % 2 === 0 ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                                            {i % 2 === 0 ? 'Lançado' : 'Pendente'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-right font-bold text-white">
                                        R$ 1.500,00
                                    </td>
                                    <td className="py-4 px-4 text-right">
                                        <button className="text-primary text-xs font-bold hover:underline">Ver Recibo</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
