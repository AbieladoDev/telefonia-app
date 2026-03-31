'use client';

import { useStore } from '@/lib/store';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileDown, Send, CheckCircle, XCircle, FileText } from 'lucide-react';
import { formatCurrency, formatCNPJ, formatPhone } from '@/lib/utils/format';
import { toast } from 'sonner';

export default function PropostaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const proposalId = params.id as string;

  const { proposals, empresa, leads, products, users, updateProposal } = useStore();

  const proposal = proposals.find((p) => p.id === proposalId);
  const lead = leads.find((l) => l.id === proposal?.leadId);
  const user = users.find((u) => u.id === proposal?.userId);
  const selectedProducts = products.filter((p) => proposal?.products.includes(p.id));

  if (!proposal || !lead) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <FileText className="h-8 w-8 text-muted-foreground/40" />
        <p className="mt-2 text-sm text-muted-foreground">Proposta não encontrada</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => router.push('/propostas')}>
          Voltar para Propostas
        </Button>
      </div>
    );
  }

  const calculateTotal = () =>
    selectedProducts.reduce((t, p) => t + p.price, 0);

  const handleDownloadPdf = async () => {
    try {
      const { pdf } = await import('@react-pdf/renderer');
      const { ProposalPDF } = await import('@/components/proposal-pdf');

      const blob = await pdf(
        <ProposalPDF
          proposal={proposal}
          empresa={empresa}
          lead={lead}
          products={selectedProducts}
          user={user || null}
        />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proposta-${proposal.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF gerado com sucesso');
    } catch (error) {
      toast.error('Erro ao gerar PDF');
      console.error(error);
    }
  };

  const handleStatusChange = (newStatus: 'rascunho' | 'enviada' | 'aceita' | 'recusada') => {
    updateProposal(proposal.id, { status: newStatus });
    toast.success(`Status alterado para ${newStatus}`);
  };

  const statusStyle: Record<string, string> = {
    rascunho: 'bg-muted text-muted-foreground',
    enviada: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    aceita: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    recusada: 'bg-red-500/10 text-red-600 dark:text-red-400',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/propostas')}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">Proposta #{proposal.id.replace('prop-', '')}</h1>
              <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${statusStyle[proposal.status]}`}>
                {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Criada em {new Date(proposal.date).toLocaleDateString('pt-BR')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleDownloadPdf}>
            <FileDown className="h-4 w-4" />
            PDF
          </Button>
          {proposal.status === 'rascunho' && (
            <Button size="sm" className="gap-1.5" onClick={() => handleStatusChange('enviada')}>
              <Send className="h-4 w-4" />
              Enviar
            </Button>
          )}
          {proposal.status === 'enviada' && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-emerald-500/50 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                onClick={() => handleStatusChange('aceita')}
              >
                <CheckCircle className="h-4 w-4" />
                Aceitar
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-red-500/50 text-red-600 hover:bg-red-500/10 dark:text-red-400"
                onClick={() => handleStatusChange('recusada')}
              >
                <XCircle className="h-4 w-4" />
                Recusar
              </Button>
            </>
          )}
          {(proposal.status === 'aceita' || proposal.status === 'recusada') && (
            <Button variant="outline" size="sm" onClick={() => handleStatusChange('rascunho')}>
              Reverter
            </Button>
          )}
        </div>
      </div>

      {/* Info cards grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Empresa */}
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-medium">Empresa</h2>
          </div>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Nome</p>
              <p className="text-sm font-medium">{empresa.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">CNPJ</p>
              <p className="text-sm font-mono">{formatCNPJ(empresa.cnpj)}</p>
            </div>
            {empresa.website && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Website</p>
                <p className="text-sm">{empresa.website}</p>
              </div>
            )}
            {empresa.phone0800 && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Telefone</p>
                <p className="text-sm font-mono">{formatPhone(empresa.phone0800)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Lead */}
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-medium">Lead</h2>
          </div>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Razão Social</p>
              <p className="text-sm font-medium">{lead.razaoSocial}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">CNPJ</p>
              <p className="text-sm font-mono">{formatCNPJ(lead.cnpj)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Contato</p>
              <p className="text-sm font-medium">{lead.contactPerson.name}</p>
              <p className="text-xs text-muted-foreground">{lead.contactPerson.email}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Telefone</p>
              <p className="text-sm font-mono">{formatPhone(lead.contactPerson.phone)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Consultor */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h2 className="text-sm font-medium">Consultor</h2>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Nome</p>
            <p className="text-sm font-medium">{user?.name || 'N/A'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="text-sm">{user?.email || 'N/A'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Telefone</p>
            <p className="text-sm font-mono">{user ? formatPhone(user.phone) : 'N/A'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Cargo</p>
            <p className="text-sm">{user?.role || 'N/A'}</p>
          </div>
        </div>
        <div className="border-t border-border px-5 py-4">
          <p className="text-xs text-muted-foreground">Motivo do Contato</p>
          <p className="mt-1 text-sm">{proposal.motivoContato}</p>
        </div>
      </div>

      {/* Produtos */}
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="border-b border-border bg-card px-5 py-3">
          <h2 className="text-sm font-medium">Produtos e Serviços</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Produto</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Categoria</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Velocidade</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Valor Mensal</th>
            </tr>
          </thead>
          <tbody>
            {selectedProducts.map((product) => (
              <tr key={product.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium">{product.name}</p>
                  {product.features.length > 0 && (
                    <p className="text-xs text-muted-foreground">{product.features.join(', ')}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center rounded-md border border-border px-2 py-0.5 text-xs">
                    {product.category.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{product.speed || 'N/A'}</td>
                <td className="px-4 py-3 text-right text-sm font-medium tabular-nums">
                  {formatCurrency(product.price)}
                </td>
              </tr>
            ))}
            <tr className="bg-muted/50">
              <td colSpan={3} className="px-4 py-3 text-sm font-semibold">Total</td>
              <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums">
                {formatCurrency(calculateTotal())}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Detalhes adicionais */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h2 className="text-sm font-medium">Detalhes Adicionais</h2>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Data</p>
            <p className="text-sm">{new Date(proposal.date).toLocaleDateString('pt-BR')}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Local</p>
            <p className="text-sm">{proposal.location}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
