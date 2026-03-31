'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatCurrency } from '@/lib/utils/format';
import { useRouter } from 'next/navigation';
import { Search, Plus, Eye, Trash2, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import Link from 'next/link';

export default function PropostasPage() {
  const router = useRouter();
  const { proposals, leads, products, users, deleteProposal } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = proposals.filter((p) => {
    const lead = leads.find((l) => l.id === p.leadId);
    const matchSearch =
      search === '' ||
      lead?.razaoSocial.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'todos' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const calculateTotal = (productIds: string[]) =>
    productIds.reduce((t, id) => t + (products.find((p) => p.id === id)?.price || 0), 0);

  const statusCounts = {
    todos: proposals.length,
    rascunho: proposals.filter((p) => p.status === 'rascunho').length,
    enviada: proposals.filter((p) => p.status === 'enviada').length,
    aceita: proposals.filter((p) => p.status === 'aceita').length,
    recusada: proposals.filter((p) => p.status === 'recusada').length,
  };

  const filters = [
    { key: 'todos', label: 'Todas' },
    { key: 'rascunho', label: 'Rascunho' },
    { key: 'enviada', label: 'Enviadas' },
    { key: 'aceita', label: 'Aceitas' },
    { key: 'recusada', label: 'Recusadas' },
  ];

  const statusStyle: Record<string, string> = {
    rascunho: 'bg-muted text-muted-foreground',
    enviada: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    aceita: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    recusada: 'bg-red-500/10 text-red-600 dark:text-red-400',
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteProposal(deleteId);
      toast.success('Proposta excluída');
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Propostas</h1>
        <p className="text-sm text-muted-foreground">Gerencie todas as propostas comerciais</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-9 w-full sm:w-64 pl-8 text-sm"
              placeholder="Buscar proposta..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button size="sm" className="h-9 gap-1.5 text-sm shrink-0" render={<Link href="/propostas/new" />}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nova Proposta</span>
            <span className="sm:hidden">Nova</span>
          </Button>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                statusFilter === f.key
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {f.label}
              <span className="ml-1.5 tabular-nums">
                {statusCounts[f.key as keyof typeof statusCounts]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Lead</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Consultor</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Data</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Total</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center">
                  <div className="flex flex-col items-center">
                    <FileText className="h-8 w-8 text-muted-foreground/40" />
                    <p className="mt-2 text-sm text-muted-foreground">Nenhuma proposta encontrada</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((proposal) => {
                const lead = leads.find((l) => l.id === proposal.leadId);
                const user = users.find((u) => u.id === proposal.userId);
                return (
                  <tr
                    key={proposal.id}
                    className="border-b border-border last:border-0 cursor-pointer transition-colors hover:bg-muted/50"
                    onClick={() => router.push(`/propostas/${proposal.id}`)}
                  >
                    <td className="px-4 py-3 text-sm font-medium">{lead?.razaoSocial || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">{user?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm tabular-nums">
                      {new Date(proposal.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${statusStyle[proposal.status]}`}>
                        {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium tabular-nums">
                      {formatCurrency(calculateTotal(proposal.products))}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => router.push(`/propostas/${proposal.id}`)}
                          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(proposal.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6">
            <h3 className="text-sm font-medium">Confirmar exclusão</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Tem certeza que deseja excluir esta proposta? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-4 flex items-center justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => setDeleteId(null)}>
                Cancelar
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                Excluir
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
