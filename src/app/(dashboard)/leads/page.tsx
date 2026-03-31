'use client';

import { useState, useRef } from 'react';
import { useStore } from '@/lib/store';
import { formatCNPJ, formatPhone } from '@/lib/utils/format';
import { Search, List, Columns3, GripVertical, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { Lead } from '@/lib/types';

const statusConfig: { key: Lead['status']; label: string; color: string; dot: string }[] = [
  { key: 'novo', label: 'Novo', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400', dot: 'bg-blue-500' },
  { key: 'em_contato', label: 'Em Contato', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
  { key: 'negociando', label: 'Negociando', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
  { key: 'fechado', label: 'Fechado', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
  { key: 'perdido', label: 'Perdido', color: 'bg-red-500/10 text-red-600 dark:text-red-400', dot: 'bg-red-500' },
];

type StatusFilter = 'todos' | Lead['status'];
type ViewMode = 'table' | 'kanban';

export default function LeadsPage() {
  const { leads, updateLead } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const dragOverColumn = useRef<Lead['status'] | null>(null);

  const filtered = leads.filter((lead) => {
    const matchSearch =
      search === '' ||
      lead.razaoSocial.toLowerCase().includes(search.toLowerCase()) ||
      lead.contactPerson.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'todos' || lead.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusCounts: Record<StatusFilter, number> = {
    todos: leads.length,
    novo: leads.filter((l) => l.status === 'novo').length,
    em_contato: leads.filter((l) => l.status === 'em_contato').length,
    negociando: leads.filter((l) => l.status === 'negociando').length,
    fechado: leads.filter((l) => l.status === 'fechado').length,
    perdido: leads.filter((l) => l.status === 'perdido').length,
  };

  const filters: { key: StatusFilter; label: string }[] = [
    { key: 'todos', label: 'Todos' },
    { key: 'novo', label: 'Novos' },
    { key: 'em_contato', label: 'Em Contato' },
    { key: 'negociando', label: 'Negociando' },
    { key: 'fechado', label: 'Fechados' },
    { key: 'perdido', label: 'Perdidos' },
  ];

  // Drag & drop handlers
  const handleDragStart = (leadId: string) => {
    setDraggedId(leadId);
  };

  const handleDragOver = (e: React.DragEvent, status: Lead['status']) => {
    e.preventDefault();
    dragOverColumn.current = status;
  };

  const handleDrop = (e: React.DragEvent, newStatus: Lead['status']) => {
    e.preventDefault();
    if (draggedId) {
      const lead = leads.find((l) => l.id === draggedId);
      if (lead && lead.status !== newStatus) {
        updateLead(draggedId, { status: newStatus });
      }
    }
    setDraggedId(null);
    dragOverColumn.current = null;
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    dragOverColumn.current = null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Leads</h1>
        <p className="text-sm text-muted-foreground">Todos os leads cadastrados</p>
      </div>

      {/* Toolbar */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-9 w-full sm:w-64 pl-8 text-sm"
              placeholder="Buscar lead..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* View toggle */}
          <div className="flex shrink-0 items-center rounded-md border border-border">
            <button
              onClick={() => setViewMode('table')}
              className={`flex h-8 w-8 items-center justify-center rounded-l-md transition-colors ${
                viewMode === 'table' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => { setViewMode('kanban'); setStatusFilter('todos'); }}
              className={`flex h-8 w-8 items-center justify-center rounded-r-md border-l border-border transition-colors ${
                viewMode === 'kanban' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Columns3 className="h-4 w-4" />
            </button>
          </div>
        </div>
        {viewMode === 'table' && (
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
                <span className="ml-1.5 tabular-nums">{statusCounts[f.key]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table view */}
      {viewMode === 'table' && (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[540px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Razão Social</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">CNPJ</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Contato</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center">
                    <div className="flex flex-col items-center">
                      <Users className="h-8 w-8 text-muted-foreground/40" />
                      <p className="mt-2 text-sm text-muted-foreground">Nenhum lead encontrado</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => {
                  const cfg = statusConfig.find((s) => s.key === lead.status)!;
                  return (
                    <tr
                      key={lead.id}
                      className="border-b border-border last:border-0 transition-colors hover:bg-muted/50"
                    >
                      <td className="px-4 py-3 text-sm font-medium">{lead.razaoSocial}</td>
                      <td className="px-4 py-3 text-sm font-mono">{formatCNPJ(lead.cnpj)}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium">{lead.contactPerson.name}</p>
                        <p className="text-xs text-muted-foreground">{lead.contactPerson.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${cfg.color}`}>
                          {cfg.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Kanban view */}
      {viewMode === 'kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {statusConfig.map((col) => {
            const columnLeads = filtered.filter((l) => l.status === col.key);
            return (
              <div
                key={col.key}
                className="flex w-[280px] shrink-0 flex-col rounded-lg border border-border bg-muted/30"
                onDragOver={(e) => handleDragOver(e, col.key)}
                onDrop={(e) => handleDrop(e, col.key)}
              >
                {/* Column header */}
                <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
                  <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                  <span className="text-xs font-medium">{col.label}</span>
                  <span className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
                    {columnLeads.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex-1 space-y-2 p-2 min-h-[120px]">
                  {columnLeads.length === 0 ? (
                    <div className="flex h-[100px] items-center justify-center rounded-md border border-dashed border-border">
                      <p className="text-xs text-muted-foreground">Arraste leads aqui</p>
                    </div>
                  ) : (
                    columnLeads.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => handleDragStart(lead.id)}
                        onDragEnd={handleDragEnd}
                        className={`group cursor-grab rounded-lg border border-border bg-card p-3 transition-all hover:shadow-sm active:cursor-grabbing ${
                          draggedId === lead.id ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <GripVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/50 opacity-0 transition-opacity group-hover:opacity-100" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{lead.razaoSocial}</p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground font-mono">
                              {formatCNPJ(lead.cnpj)}
                            </p>
                            <div className="mt-2 flex items-center gap-1.5">
                              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-medium">
                                {lead.contactPerson.name.charAt(0)}
                              </div>
                              <span className="truncate text-xs text-muted-foreground">
                                {lead.contactPerson.name}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
