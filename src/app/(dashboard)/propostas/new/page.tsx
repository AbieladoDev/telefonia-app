'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils/format';
import { cn } from '@/lib/utils';

export default function NewPropostaPage() {
  const router = useRouter();
  const { leads, products, addProposal, currentUser, empresa } = useStore();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [motivoContato, setMotivoContato] = useState('');
  const [location, setLocation] = useState('');

  const toggleProduct = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return selectedLeadId !== '';
      case 2:
        return selectedProductIds.length > 0;
      case 3:
        return location !== '' && motivoContato !== '';
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (canProceed()) {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    } else {
      toast.error('Preencha todos os campos obrigatórios');
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = () => {
    if (!canProceed()) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const newProposal = {
      id: `prop-${Date.now()}`,
      leadId: selectedLeadId,
      userId: currentUser!.id,
      products: selectedProductIds,
      motivoContato,
      status: 'rascunho' as const,
      date: new Date().toISOString(),
      location,
    };

    addProposal(newProposal);
    toast.success('Proposta criada com sucesso');
    router.push(`/propostas/${newProposal.id}`);
  };

  const calculateTotal = () =>
    selectedProductIds.reduce((t, id) => t + (products.find((p) => p.id === id)?.price || 0), 0);

  const selectedLead = leads.find((l) => l.id === selectedLeadId);
  const selectedProducts = products.filter((p) => selectedProductIds.includes(p.id));

  const steps = ['Lead', 'Produtos', 'Revisão'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-border hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-lg font-semibold">Nova Proposta</h1>
          <p className="text-sm text-muted-foreground">Crie uma nova proposta comercial</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {steps.map((label, i) => {
          const step = i + 1;
          return (
            <div key={label} className="flex items-center gap-2 flex-1">
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-medium',
                  step < currentStep
                    ? 'border-primary bg-primary text-primary-foreground'
                    : step === currentStep
                    ? 'border-primary text-primary'
                    : 'border-border text-muted-foreground'
                )}
              >
                {step < currentStep ? <Check className="h-3.5 w-3.5" /> : step}
              </div>
              <span className="hidden text-xs font-medium sm:inline">{label}</span>
              {step < totalSteps && <div className={cn('h-px flex-1', step < currentStep ? 'bg-primary' : 'bg-border')} />}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      {currentStep === 1 && (
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-medium">Selecione o Lead</h2>
          </div>
          <div className="p-5">
            <div className="space-y-2">
              <Label>Lead</Label>
              <Select value={selectedLeadId} onValueChange={(v) => setSelectedLeadId(v ?? '')}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um lead" />
                </SelectTrigger>
                <SelectContent>
                  {leads.map((lead) => (
                    <SelectItem key={lead.id} value={lead.id}>
                      {lead.razaoSocial}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-medium">Selecione os Produtos</h2>
          </div>
          <div className="divide-y divide-border">
            {products.map((product) => (
              <div
                key={product.id}
                className={cn(
                  'flex cursor-pointer items-center gap-4 px-5 py-3 transition-colors hover:bg-muted/50',
                  selectedProductIds.includes(product.id) && 'bg-primary/5'
                )}
                onClick={() => toggleProduct(product.id)}
              >
                <input
                  type="checkbox"
                  checked={selectedProductIds.includes(product.id)}
                  onChange={() => toggleProduct(product.id)}
                  className="h-4 w-4 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{product.name}</p>
                  {product.speed && (
                    <p className="text-xs text-muted-foreground">{product.speed}</p>
                  )}
                </div>
                <span className="text-sm font-medium tabular-nums">
                  {formatCurrency(product.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-6">
          {/* Resumo */}
          <div className="rounded-lg border border-border bg-card">
            <div className="border-b border-border px-5 py-3">
              <h2 className="text-sm font-medium">Resumo da Proposta</h2>
            </div>
            <div className="divide-y divide-border">
              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Empresa</p>
                  <p className="text-sm font-medium">{empresa.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Lead</p>
                  <p className="text-sm font-medium">{selectedLead?.razaoSocial}</p>
                  <p className="text-xs text-muted-foreground font-mono">{selectedLead?.cnpj}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Consultor</p>
                  <p className="text-sm font-medium">{currentUser?.name}</p>
                  <p className="text-xs text-muted-foreground">{currentUser?.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Data</p>
                  <p className="text-sm font-medium">{new Date().toLocaleDateString('pt-BR')}</p>
                </div>
              </div>

              {/* Produtos */}
              <div className="p-5">
                <p className="mb-3 text-xs text-muted-foreground">Produtos selecionados</p>
                <div className="space-y-2">
                  {selectedProducts.map((p) => (
                    <div key={p.id} className="flex items-center justify-between text-sm">
                      <span>{p.name}</span>
                      <span className="font-medium tabular-nums">{formatCurrency(p.price)}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between border-t border-border pt-2 text-sm font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums">{formatCurrency(calculateTotal())}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Campos finais */}
          <div className="rounded-lg border border-border bg-card">
            <div className="border-b border-border px-5 py-3">
              <h2 className="text-sm font-medium">Informações Adicionais</h2>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label>Motivo do Contato</Label>
                <Textarea
                  value={motivoContato}
                  onChange={(e) => setMotivoContato(e.target.value)}
                  placeholder="Descreva o motivo do contato..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Local</Label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Cidade, Estado"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={currentStep === 1}
          className="gap-1.5"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </Button>
        {currentStep < totalSteps ? (
          <Button size="sm" onClick={handleNext} className="gap-1.5">
            Próximo
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button size="sm" onClick={handleSubmit} className="gap-1.5">
            <Check className="h-4 w-4" />
            Criar Proposta
          </Button>
        )}
      </div>
    </div>
  );
}
