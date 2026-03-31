'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ConfiguracoesPage() {
  const router = useRouter();
  const { empresa, updateEmpresa } = useStore();
  const [form, setForm] = useState({ ...empresa });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = () => {
    setIsSubmitting(true);
    updateEmpresa(form);
    toast.success('Dados da empresa atualizados');
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-border hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-lg font-semibold">Configurações</h1>
          <p className="text-sm text-muted-foreground">Edite os dados da empresa</p>
        </div>
      </div>

      {/* Dados Gerais */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h2 className="text-sm font-medium">Dados Gerais</h2>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nome da Empresa</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>CNPJ</Label>
            <Input
              value={form.cnpj}
              onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Telefone / 0800</Label>
            <Input
              value={form.phone0800 || ''}
              onChange={(e) => setForm({ ...form, phone0800: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Website</Label>
            <Input
              value={form.website || ''}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Slogan</Label>
            <Input
              value={form.slogan || ''}
              onChange={(e) => setForm({ ...form, slogan: e.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Endereço</Label>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Quem Somos */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h2 className="text-sm font-medium">Quem Somos</h2>
        </div>
        <div className="p-5">
          <div className="space-y-2">
            <Label>Descrição da empresa</Label>
            <Textarea
              value={form.quemSomos}
              onChange={(e) => setForm({ ...form, quemSomos: e.target.value })}
              rows={5}
            />
            <p className="text-xs text-muted-foreground">Este texto aparece nas propostas geradas</p>
          </div>
        </div>
      </div>

      {/* Redes Sociais */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h2 className="text-sm font-medium">Redes Sociais</h2>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Instagram</Label>
            <Input
              value={form.socialMedia?.instagram || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialMedia: { ...form.socialMedia, instagram: e.target.value },
                })
              }
              placeholder="@usuario"
            />
          </div>
          <div className="space-y-2">
            <Label>Facebook</Label>
            <Input
              value={form.socialMedia?.facebook || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialMedia: { ...form.socialMedia, facebook: e.target.value },
                })
              }
              placeholder="pagina"
            />
          </div>
          <div className="space-y-2">
            <Label>LinkedIn</Label>
            <Input
              value={form.socialMedia?.linkedin || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialMedia: { ...form.socialMedia, linkedin: e.target.value },
                })
              }
              placeholder="empresa"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button onClick={handleSave} disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          Salvar
        </Button>
      </div>
    </div>
  );
}
