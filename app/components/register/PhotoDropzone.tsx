'use client';

import { useRef, useState, type DragEvent } from 'react';
import { Camera, ImageIcon, RotateCcw, X } from 'lucide-react';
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
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [rotation, setRotation] = useState(0);

  async function traiter(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return;
    onBusy(true);
    onErreur('');
    try {
      const blob = await compresserPhoto(file);
      onApercu(URL.createObjectURL(blob));
      setRotation(0);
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
      if (cameraRef.current) cameraRef.current.value = '';
      if (galleryRef.current) galleryRef.current.value = '';
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragOver(false);
    void traiter(e.dataTransfer.files?.[0]);
  }

  function retirer() {
    onApercu('');
    onUrl('');
    setRotation(0);
  }

  return (
    <Field label="Photo" hint="Facultatif · compressée automatiquement pour le mobile">
      <div
        className={cn(
          'rounded-2xl border-2 border-dashed border-border bg-cotton px-4 py-5 transition-colors',
          dragOver && 'border-gold bg-gold/10',
          apercu && 'border-solid border-indigo-soft'
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        {apercu ? (
          <div className="flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={apercu}
              alt="Aperçu"
              className="h-24 w-24 rounded-full object-cover ring-2 ring-gold transition-transform"
              style={{ transform: `rotate(${rotation}deg)` }}
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-sm font-semibold text-indigo"
                onClick={() => setRotation((r) => (r + 90) % 360)}
              >
                <RotateCcw className="h-4 w-4" />
                Tourner
              </button>
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-sm font-semibold text-indigo"
                onClick={() => galleryRef.current?.click()}
                disabled={envoiPhoto}
              >
                Changer
              </button>
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-700"
                onClick={retirer}
              >
                <X className="h-4 w-4" />
                Retirer
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-center text-sm font-semibold text-indigo">
              {envoiPhoto ? 'Envoi et compression…' : 'Choisissez une photo'}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={envoiPhoto}
                onClick={() => cameraRef.current?.click()}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-indigo px-4 text-sm font-bold text-white transition hover:bg-navy disabled:opacity-50"
              >
                <Camera className="h-5 w-5" />
                Prendre une photo
              </button>
              <button
                type="button"
                disabled={envoiPhoto}
                onClick={() => galleryRef.current?.click()}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-bold text-indigo transition hover:bg-cotton disabled:opacity-50"
              >
                <ImageIcon className="h-5 w-5" />
                Choisir dans la galerie
              </button>
            </div>
            <p className="text-center text-xs text-muted">
              Ou glissez-déposez une image ici
            </p>
          </div>
        )}

        {/* Caméra (mobile) */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => void traiter(e.target.files?.[0])}
        />
        {/* Galerie — sans capture pour ouvrir le sélecteur de fichiers */}
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void traiter(e.target.files?.[0])}
        />
      </div>
    </Field>
  );
}
