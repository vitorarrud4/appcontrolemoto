import React, { useState, useEffect } from 'react';
import { Wallet, Save, Plus, Minus, CheckCircle2, RefreshCw } from 'lucide-react';
import { supabase } from './supabase';

export default function CaixaDisponivel({ saldoAtual = 0, onAtualizar }) {
  const [novoSaldo, setNovoSaldo] = useState('');
  const [valorMovimentacao, setValorMovimentacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  useEffect(() => {
    setNovoSaldo(String(saldoAtual));
  }, [saldoAtual]);

  const formatarMoeda = (valor) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0);

  const exibirFeedback = (texto) => {
    setMensagemSucesso(texto);
    setTimeout(() => setMensagemSucesso(''), 3500);
  };

  // Atualizando o saldo exato diretamente no banco de dados
  const handleDefinirSaldo = async (e) => {
    e.preventDefault();
    const valorNumerico = parseFloat(String(novoSaldo).replace(',', '.')) || 0;

    setSalvando(true);
    try {
      const { error } = await supabase
        .from('caixa_disponivel')
        .upsert({ id: 1, saldo: valorNumerico, updated_at: new Date().toISOString() });

      if (error) throw error;
      if (onAtualizar) await onAtualizar();
      exibirFeedback('Saldo do caixa atualizado com sucesso!');
    } catch (err) {
      console.error('Erro ao atualizar saldo do caixa:', err);
      alert('Erro ao salvar o saldo do caixa no Supabase.');
    } finally {
      setSalvando(false);
    }
  };

  // Somando ou subtraindo valores rapidamente do caixa atual
  const handleMovimentacaoRapida = async (tipo) => {
    const valor = parseFloat(String(valorMovimentacao).replace(',', '.')) || 0;
    if (valor <= 0) return;

    const saldoCalculado = tipo === 'adicionar' ? Number(saldoAtual) + valor : Math.max(0, Number(saldoAtual) - valor);

    setSalvando(true);
    try {
      const { error } = await supabase
        .from('caixa_disponivel')
        .upsert({ id: 1, saldo: saldoCalculado, updated_at: new Date().toISOString() });

      if (error) throw error;
      setValorMovimentacao('');
      if (onAtualizar) await onAtualizar();
      exibirFeedback(
        tipo === 'adicionar'
          ? `Aporte de ${formatarMoeda(valor)} adicionado ao caixa!`
          : `Retirada de ${formatarMoeda(valor)} registrada no caixa!`
      );
    } catch (err) {
      console.error('Erro ao movimentar saldo do caixa:', err);
      alert('Erro ao movimentar o saldo do caixa.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4 font-sans text-slate-800 space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 text-blue-600 rounded-2xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Caixa Disponível</h1>
            <p className="text-xs text-slate-500">Reserva financeira para gastos adicionais e oportunidades</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onAtualizar}
          className="p-2 border border-slate-200 rounded-xl hover:bg-slate-100 transition text-slate-600 cursor-pointer"
          title="Atualizar saldo"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Card de Saldo Atual */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-md flex justify-between items-center">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Saldo Disponível em Caixa</p>
          <h2 className="text-3xl font-extrabold text-emerald-400 mt-1">{formatarMoeda(saldoAtual)}</h2>
          <p className="text-[11px] text-slate-400 mt-2">
            Este valor é somado automaticamente ao Capital Investido no Dashboard.
          </p>
        </div>
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
          <Wallet className="w-8 h-8 text-emerald-400" />
        </div>
      </div>

      {/* Feedback de sucesso */}
      {mensagemSucesso && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{mensagemSucesso}</span>
        </div>
      )}

      {/* Movimentação Rápida (Aporte / Retirada) */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Movimentação Rápida</h3>
          <p className="text-xs text-slate-400">Adicione ou subtraia um valor pontual do saldo atual</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            step="0.01"
            placeholder="Ex: 500,00"
            value={valorMovimentacao}
            onChange={(e) => setValorMovimentacao(e.target.value)}
            className="flex-1 p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={salvando || !valorMovimentacao}
              onClick={() => handleMovimentacaoRapida('adicionar')}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Adicionar
            </button>
            <button
              type="button"
              disabled={salvando || !valorMovimentacao}
              onClick={() => handleMovimentacaoRapida('subtrair')}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              <Minus className="w-4 h-4" /> Subtrair
            </button>
          </div>
        </div>
      </div>

      {/* Definir Saldo Exato */}
      <form onSubmit={handleDefinirSaldo} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Definir Saldo Total Manualmente</h3>
          <p className="text-xs text-slate-400">Substitui o valor atual do caixa pelo novo valor informado</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            step="0.01"
            placeholder="0,00"
            value={novoSaldo}
            onChange={(e) => setNovoSaldo(e.target.value)}
            className="flex-1 p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button
            type="submit"
            disabled={salvando}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition cursor-pointer"
          >
            <Save className="w-4 h-4 text-blue-400" />
            {salvando ? 'Salvando...' : 'Atualizar Caixa'}
          </button>
        </div>
      </form>
    </div>
  );
}