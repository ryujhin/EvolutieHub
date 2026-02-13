'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Save, Building2, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';

export default function CompanyFormPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        nome: '',
        cnpj: '',
        codigo_alterdata: '',
        situacao_caixa: 'positivo' as 'positivo' | 'negativo',
        conciliacao_bancaria: false,
        parcelamento_ativo: false
    });

    useEffect(() => {
        const fetchCompany = async () => {
            if (!id || id === 'nova') return;

            const { data, error } = await supabase
                .from('companies')
                .select('*')
                .eq('id', id)
                .single();

            if (data) {
                setFormData({
                    nome: data.nome,
                    cnpj: data.cnpj,
                    codigo_alterdata: data.codigo_alterdata || '',
                    situacao_caixa: data.situacao_caixa,
                    conciliacao_bancaria: data.conciliacao_bancaria,
                    parcelamento_ativo: data.parcelamento_ativo
                });
            }
        };

        fetchCompany();
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (id && id !== 'nova') {
                const { error } = await supabase
                    .from('companies')
                    .update(formData)
                    .eq('id', id);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('companies')
                    .insert([{ ...formData, user_id: user?.id }]);
                if (error) throw error;
            }

            if (id && id !== 'nova') {
                showToast('Empresa atualizada com sucesso!');
            } else {
                showToast('Nova empresa cadastrada!');
            }
            router.push('/empresas');
        } catch (err) {
            console.error('Error saving company:', err);
            showToast('Erro ao salvar empresa.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Deseja realmente excluir esta empresa?')) return;

        setLoading(true);
        try {
            const { error } = await supabase
                .from('companies')
                .delete()
                .eq('id', id);
            if (error) {
                showToast('Erro ao excluir empresa.', 'error');
                throw error;
            }
            showToast('Empresa removida com sucesso');
            router.push('/empresas');
        } catch (err) {
            console.error('Error deleting company:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-400 hover:text-white transition-standard">
                    <ArrowLeft size={20} />
                    Voltar
                </button>
                {id && id !== 'nova' && (
                    <Button variant="danger" size="sm" onClick={handleDelete} disabled={loading} className="gap-2">
                        <Trash2 size={16} />
                        Excluir Empresa
                    </Button>
                )}
            </div>

            <div className="max-w-3xl mx-auto">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        {id && id !== 'nova' ? 'Editar Empresa' : 'Nova Empresa'}
                    </h1>
                    <p className="text-gray-400 mt-2">Preencha as informações básicas da organização.</p>
                </div>

                <Card className="mt-8 overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-1 bg-primary h-full"></div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <Input
                                    label="Nome da Empresa"
                                    placeholder="Razão Social ou Nome Fantasia"
                                    value={formData.nome}
                                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                                    required
                                />
                            </div>

                            <Input
                                label="CNPJ"
                                placeholder="00.000.000/0000-00"
                                value={formData.cnpj}
                                onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                                required
                            />

                            <Input
                                label="Código Alterdata"
                                placeholder="Ex: ABC-123"
                                value={formData.codigo_alterdata}
                                onChange={(e) => setFormData({ ...formData, codigo_alterdata: e.target.value })}
                            />

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-400 ml-1">Situação de Caixa</label>
                                <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, situacao_caixa: 'positivo' })}
                                        className={cn(
                                            "flex-1 py-2 text-xs font-bold rounded-lg transition-standard",
                                            formData.situacao_caixa === 'positivo' ? "bg-green-500 text-white shadow-lg" : "text-gray-500 hover:text-white"
                                        )}
                                    >
                                        POSITIVO
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, situacao_caixa: 'negativo' })}
                                        className={cn(
                                            "flex-1 py-2 text-xs font-bold rounded-lg transition-standard",
                                            formData.situacao_caixa === 'negativo' ? "bg-red-500 text-white shadow-lg" : "text-gray-500 hover:text-white"
                                        )}
                                    >
                                        NEGATIVO
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/5 pb-2">Configurações Adicionais</h3>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-standard cursor-pointer"
                                onClick={() => setFormData({ ...formData, conciliacao_bancaria: !formData.conciliacao_bancaria })}>
                                <div>
                                    <p className="text-sm font-bold text-white">Conciliação Bancária</p>
                                    <p className="text-xs text-gray-500">Ativa a importação automática de extratos.</p>
                                </div>
                                <div className={cn(
                                    "w-12 h-6 rounded-full relative transition-standard p-1",
                                    formData.conciliacao_bancaria ? "bg-primary" : "bg-gray-700"
                                )}>
                                    <div className={cn(
                                        "w-4 h-4 bg-white rounded-full transition-standard shadow-md",
                                        formData.conciliacao_bancaria ? "ml-6" : "ml-0"
                                    )}></div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-standard cursor-pointer"
                                onClick={() => setFormData({ ...formData, parcelamento_ativo: !formData.parcelamento_ativo })}>
                                <div>
                                    <p className="text-sm font-bold text-white">Parcelamento Ativo</p>
                                    <p className="text-xs text-gray-500">Indica se a empresa possui débitos parcelados.</p>
                                </div>
                                <div className={cn(
                                    "w-12 h-6 rounded-full relative transition-standard p-1",
                                    formData.parcelamento_ativo ? "bg-primary" : "bg-gray-700"
                                )}>
                                    <div className={cn(
                                        "w-4 h-4 bg-white rounded-full transition-standard shadow-md",
                                        formData.parcelamento_ativo ? "ml-6" : "ml-0"
                                    )}></div>
                                </div>
                            </div>
                        </div>

                        <Button type="submit" disabled={loading} className="w-full py-4 text-base gap-2">
                            <Save size={20} />
                            {loading ? 'Salvando...' : 'Salvar Alterações'}
                        </Button>
                    </form>
                </Card>
            </div>
        </div>
    );
}
