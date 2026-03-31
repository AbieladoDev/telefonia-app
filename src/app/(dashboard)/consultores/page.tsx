'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatPhone } from '@/lib/utils/format';
import { Search, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function ConsultoresPage() {
  const { users } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'ativo' | 'inativo'>('todos');

  const filtered = users.filter((u) => {
    const matchSearch =
      search === '' ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'todos' ||
      (statusFilter === 'ativo' && u.isActive) ||
      (statusFilter === 'inativo' && !u.isActive);
    return matchSearch && matchStatus;
  });

  const counts = {
    todos: users.length,
    ativo: users.filter((u) => u.isActive).length,
    inativo: users.filter((u) => !u.isActive).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Consultores</h1>
        <p className="text-sm text-muted-foreground">Todos os consultores da empresa</p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-9 w-full sm:w-64 pl-8 text-sm"
            placeholder="Buscar consultor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-1">
          {(['todos', 'ativo', 'inativo'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${
                statusFilter === key
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {key === 'todos' ? 'Todos' : key === 'ativo' ? 'Ativos' : 'Inativos'}
              <span className="ml-1.5 tabular-nums">{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[580px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Nome</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Email</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Telefone</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Cargo</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center">
                  <div className="flex flex-col items-center">
                    <Users className="h-8 w-8 text-muted-foreground/40" />
                    <p className="mt-2 text-sm text-muted-foreground">Nenhum consultor encontrado</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-muted/50"
                >
                  <td className="px-4 py-3 text-sm font-medium">{user.name}</td>
                  <td className="px-4 py-3 text-sm">{user.email}</td>
                  <td className="px-4 py-3 text-sm font-mono">{formatPhone(user.phone)}</td>
                  <td className="px-4 py-3 text-sm">{user.role}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          user.isActive ? 'bg-emerald-500' : 'bg-red-500'
                        }`}
                      />
                      {user.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
