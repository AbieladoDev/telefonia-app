'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatCurrency } from '@/lib/utils/format';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function ProdutosPage() {
  const { products } = useStore();
  const [search, setSearch] = useState('');

  const filtered = products.filter(
    (p) =>
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Produtos</h1>
        <p className="text-sm text-muted-foreground">Todos os produtos disponíveis</p>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-9 w-full sm:w-64 pl-8 text-sm"
            placeholder="Buscar produto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Categoria</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Nome</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Velocidade</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Preço</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Features</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  Nenhum produto encontrado
                </td>
              </tr>
            ) : (
              filtered.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-muted/50"
                >
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-md border border-border px-2 py-0.5 text-xs font-medium">
                      {product.category.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium">{product.name}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{product.speed || '-'}</td>
                  <td className="px-4 py-3 text-right text-sm font-medium tabular-nums">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {product.features.slice(0, 3).map((f, i) => (
                        <span key={i} className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                          {f}
                        </span>
                      ))}
                      {product.features.length > 3 && (
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                          +{product.features.length - 3}
                        </span>
                      )}
                    </div>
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
