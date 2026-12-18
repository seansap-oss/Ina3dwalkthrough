import { useEffect, useState } from 'react';
import { useMuseumStore } from './useMuseumStore';
import type { InteractiveArtifact } from '../data/interactiveArtifacts';

export const sample = '/moirang-1944.mp4';
export const fileTag = 'local-video:';

export async function videoFile(id: string, value?: File | null): Promise<File | undefined> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('ina-exhibit-media', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('videos');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    return await new Promise<File | undefined>((resolve, reject) => {
      const tx = db.transaction('videos', value === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore('videos');
      const req =
        value === undefined
          ? store.get(id)
          : value === null
            ? store.delete(id)
            : store.put(value, id);
      tx.oncomplete = () => resolve(value === undefined ? req.result : undefined);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function useExhibitVideo(item: InteractiveArtifact | null) {
  const overrides = useMuseumStore((s) => s.artifactOverrides);
  const id = item?.id;
  const ov = id ? overrides[id] : undefined;
  const preview = id === 'art-z3-curved-wall' ? '/moirang-1944-wide.mp4' : sample;
  const source = ov?.videoUrl?.trim() || item?.videoUrl || preview;
  const [file, setFile] = useState<{ id: string; source: string; url: string }>();
  const local = source.startsWith(fileTag);
  useEffect(() => {
    if (!id || !local) {
      setFile(undefined);
      return;
    }
    let disposed = false,
      url = '';
    videoFile(id)
      .then((blob) => {
        if (disposed) return;
        if (blob) url = URL.createObjectURL(blob);
        setFile({ id, source, url });
      })
      .catch(() => {
        if (!disposed) setFile({ id, source, url: '' });
      });
    return () => {
      disposed = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, source, local]);
  return {
    url: !local ? source : file && file.id === id && file.source === source ? file.url : undefined,
    title:
      ov?.filmTitle?.trim() ||
      (source === preview ? 'Moirang 1944 · Illustrated preview' : item?.filmTitle),
    duration: ov?.filmDuration?.trim() || (source === preview ? '00:24' : ''),
  };
}
