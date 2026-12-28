import type { Arte } from './tipos';
import { S, render } from './estado';
import { supabase } from './banco';

/* Artes e miniaturas ficam em pastas privadas do Storage. A tela usa links temporários,
   pedidos uma vez e guardados até perto de vencer. */
const VALIDADE = 3600;
const links = new Map<string, { url: string; ate: number }>();
const pedir = new Map<string, Set<string>>();
let marcado = false;

async function buscar() {
  marcado = false;
  const lotes = [...pedir];
  pedir.clear();
  for (const [balde, nomes] of lotes) {
    const { data } = await supabase!.storage.from(balde).createSignedUrls([...nomes], VALIDADE);
    /* arquivo que não veio fica sem link por um minuto, para não pedir sem parar */
    for (const n of nomes) links.set(balde + '/' + n, { url: '', ate: Date.now() + 60e3 });
    for (const l of data || [])
      if (l.signedUrl && l.path) links.set(balde + '/' + l.path, { url: l.signedUrl, ate: Date.now() + (VALIDADE - 300) * 1000 });
  }
  render();
}
export function linkDe(balde: 'artes' | 'miniaturas', nome: string): string {
  const c = links.get(balde + '/' + nome);
  if (c && c.ate > Date.now()) return c.url;
  if (!supabase) return '';
  if (!pedir.has(balde)) pedir.set(balde, new Set());
  pedir.get(balde)!.add(nome);
  if (!marcado) {
    marcado = true;
    setTimeout(() => void buscar().catch(() => {}), 30);
  }
  return c?.url || '';
}
export const artUrl = (a: Arte) => (a.id.startsWith('data:') ? a.id : linkDe('artes', a.id));

export async function enviarArte(f: File): Promise<Arte> {
  if (!supabase) {
    if (f.size > 1.5e6) throw new Error('no modo local cabem só arquivos de até 1,5 MB');
    const id = await new Promise<string>((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result));
      r.onerror = () => no(new Error('arquivo não pôde ser lido'));
      r.readAsDataURL(f);
    });
    return { id, name: f.name, type: f.type };
  }
  const ext = f.name.match(/\.[a-z0-9]{1,8}$/i)?.[0].toLowerCase() || '';
  const id = crypto.randomUUID() + ext;
  const { error } = await supabase.storage.from('artes').upload(id, f, { contentType: f.type || undefined });
  if (error) throw error;
  return { id, name: f.name, type: f.type };
}
export async function baixarArte(a: Arte, nome: string) {
  let b: Blob;
  if (a.id.startsWith('data:')) b = await (await fetch(a.id)).blob();
  else {
    const { data, error } = await supabase!.storage.from('artes').download(a.id);
    if (error) throw error;
    b = data;
  }
  const l = document.createElement('a');
  l.href = URL.createObjectURL(b);
  l.download = a.name || nome;
  l.click();
  setTimeout(() => URL.revokeObjectURL(l.href), 10e3);
}
/** Posição do conteúdo na lista de perfis com Instagram ligado. */
export const temInstagram = () => S.profiles.some((p) => p.igId && p.active !== false);
