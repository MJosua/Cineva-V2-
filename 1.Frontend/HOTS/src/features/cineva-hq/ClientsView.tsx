import { useState } from 'react';
import { albumProps } from '../cineva-shared/jobPalette';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { HotsForm } from '../cineva-shared/HotsForm';
import { useWorkspace } from '../cineva-shared/WorkspaceContext';
import { focusAction } from '../cineva-shared/focus';
import { NextStepCard } from '../cineva-shared/NextStepCard';

export function ClientsView() {
  const { data, mutate } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  if (!data) return null;

  const filtered = data.clients.filter(c =>
    `${c.name} ${c.contact} ${c.email}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <section className="space-y-4 min-w-0">
      {/* F4/F5: titik fokus = keadaan portofolio brand; judul "Brand & client CRM" mengulang judul halaman (L6). */}
      {(() => {
        const active = data.clients.filter(c => data.jobs.some(j => j.clientId === c.id && !j.archived && j.status !== 'done')).length;
        return (
          <NextStepCard
            testId="clients-next-step"
            eyebrow="Brand & client"
            title={`${data.clients.length} brand · ${active} dengan project aktif`}
            detail={`${data.clients.length - active} brand belum punya project berjalan.`}
            action={<Button className={`min-h-11 ${focusAction}`} onClick={() => setOpen(true)}>Tambah client</Button>}
          />
        );
      })()}

      <Input
        className="min-w-0 w-full max-w-md"
        aria-label="Cari client"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Cari brand, kontak, atau email..."
      />

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {filtered.map(client => {
          const projectCount = data.jobs.filter(j => j.clientId === client.id).length;
          return (
            <Card key={client.id} className="min-w-0" {...albumProps(client.name)}>
              <CardContent className="space-y-2 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm sm:text-base break-words">{client.name}</h3>
                  <Badge variant="secondary" className="shrink-0">{projectCount} project</Badge>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground break-words">{client.contact}</p>
                <p className="text-xs text-muted-foreground break-all">{client.email}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-muted-foreground">Tidak ada client yang cocok dengan pencarian.</p>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Client baru</DialogTitle>
            <DialogDescription>Data client tersimpan secara lokal pada sesi browser ini.</DialogDescription>
          </DialogHeader>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <HotsForm
            schema={{
              title: 'Client',
              fields: [
                { name: 'name', label: 'Nama brand', type: 'text', required: true },
                { name: 'contact', label: 'Kontak PIC', type: 'text', required: true },
                { name: 'email', label: 'Email', type: 'email', required: true },
              ],
            }}
            submitLabel="Simpan client"
            onSubmit={async values => {
              setError('');
              const name = String(values.name).trim();
              if (data.clients.some(c => c.name.toLowerCase() === name.toLowerCase())) {
                setError('Nama client sudah ada.');
                return;
              }
              if (
                await mutate(current => ({
                  ...current,
                  clients: [
                    ...current.clients,
                    {
                      id: crypto.randomUUID(),
                      name,
                      contact: String(values.contact).trim(),
                      email: String(values.email).trim(),
                    },
                  ],
                }))
              ) {
                setOpen(false);
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
