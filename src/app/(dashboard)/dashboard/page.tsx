'use client';

import { useStore } from '@/lib/store';
import { Users, FileText, CheckCircle2, Package } from 'lucide-react';

export default function DashboardPage() {
  const leads = useStore((state) => state.leads);
  const proposals = useStore((state) => state.proposals);
  const products = useStore((state) => state.products);
  const users = useStore((state) => state.users);

  const stats = [
    {
      title: 'Total Leads',
      value: leads.length,
      icon: Users,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      title: 'Produtos',
      value: products.length,
      icon: Package,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      title: 'Propostas',
      value: proposals.length,
      icon: FileText,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-500/10',
    },
    {
      title: 'Aceitas',
      value: proposals.filter((p) => p.status === 'aceita').length,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Visão geral do sistema
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-lg border border-border bg-card p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                {stat.title}
              </span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-md ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Atividade recente */}
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-medium">Atividade Recente</h2>
          </div>
          <div className="divide-y divide-border">
            {proposals.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <FileText className="h-8 w-8 text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">Nenhuma proposta</p>
              </div>
            ) : (
              proposals.slice(0, 5).map((proposal) => {
                const lead = leads.find((l) => l.id === proposal.leadId);
                const user = users.find((u) => u.id === proposal.userId);
                return (
                  <div
                    key={proposal.id}
                    className="flex items-center justify-between px-5 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        Proposta #{proposal.id.replace('prop-', '')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lead?.razaoSocial || 'N/A'} &middot; {user?.name || 'N/A'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${
                        proposal.status === 'aceita'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : proposal.status === 'enviada'
                          ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          : proposal.status === 'recusada'
                          ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {proposal.status}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Leads recentes */}
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-medium">Leads Recentes</h2>
          </div>
          <div className="divide-y divide-border">
            {leads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Users className="h-8 w-8 text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">Nenhum lead</p>
              </div>
            ) : (
              leads.slice(0, 5).map((lead) => (
                <div
                  key={lead.id}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/10">
                    <Users className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{lead.razaoSocial}</p>
                    <p className="text-xs text-muted-foreground">{lead.contactPerson.name}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
