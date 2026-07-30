'use client';

import { useRef, useState, type DragEvent } from 'react';
import { Upload } from 'lucide-react';
import { browserClient } from '@/lib/supabaseBrowser';
import { compresserPhoto } from '@/lib/register-defaults';
import { cn } from '@/lib/utils';
import { Field } from './form-ui';

type Props = {
  apercu: string;
  envoiPhoto: boolean;
  onApercu: (url: string) => void;
  onUrl: (url: string) => void;
  onErreur: (msg: string) => void;
  onBusy: (busy: boolean) => void;
};

export default function PhotoDropzone({
  apercu,
  envoiPhoto,
  onApercu,
  onUrl,
  onErreur,
  onBusy,
}: Props) {
  const fichierRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  async function traiter(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return;
    onBusy(true);
    onErreur('');
    try {
      const blob = await compresserPhoto(file);
      onApercu(URL.createObjectURL(blob));
      const chemin = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await browserClient.storage
        .from('photos')
        .upload(chemin, blob, { contentType: 'image/jpeg', upsert: false });
      if (error) throw error;
      const { data } = browserClient.storage.from('photos').getPublicUrl(chemin);
      onUrl(data.publicUrl);
    } catch {
      onErreur("La photo n'est pas passée. Continuez sans — vous pourrez l'ajouter plus tard.");
      onApercu('');
      onUrl('');
    } finally {
      onBusy(false);
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragOver(false);
    void traiter(e.dataTransfer.files?.[0]);
  }

  return (
    <Field label="Photo" hint="Facultatif · compressée pour le forfait mobile">
      <div
        className={cn(
          'flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-cotton px-4 py-5 text-center transition-colors',
          dragOver && 'border-gold bg-gold/10',
          apercu && 'border-solid border-indigo-soft'
        )}
        onClick={() => fichierRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') fichierRef.current?.click();
        }}
      >
        {apercu ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={apercu} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-gold" />
        ) : (
          <Upload className="h-7 w-7 text-indigo" />
        )}
        <span className="text-sm font-semibold text-indigo">
          {envoiPhoto ? 'Envoi…' : apercu ? 'Changer la photo' : 'Cliquez ou déposez une photo'}
        </span>
        <input
          ref={fichierRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => void traiter(e.target.files?.[0])}
        />
      </div>
    </Field>
  );
}
