import {
  Children, isValidElement, useEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode,
} from 'react';
import { useEstado } from '@/lib/estado';

/** Estilo escrito como texto, para os trechos que só existem em algumas linhas. */
export const css = (s: string): CSSProperties =>
  Object.fromEntries(
    s
      .split(';')
      .filter(Boolean)
      .map((d) => {
        const [k, v] = d.split(':');
        return [k.trim().replace(/-(\w)/g, (_, c) => c.toUpperCase()), v.trim()];
      }),
  );
export type CSS = CSSProperties;
/** Chave de lista: usa o id do registro quando existe. */
export const chave = (x: any, i: number) => x?.id ?? (x?.m?.id ? `${x.m.id}|${x.i}` : i);
/** Lista com itens, ou null para cair na mensagem de lista vazia. */
export const ou = (x: any) => (Array.isArray(x) && !x.length ? null : x);

/* Campos não controlados: a pessoa digita à vontade e o valor só é trocado
   quando o dado de origem muda e o campo não está em uso. */
function useValor<T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(v: any) {
  const ref = useRef<T>(null);
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    const e = ref.current;
    const s = v == null ? '' : String(v);
    if (e && e.value !== s && (document.activeElement !== e || e instanceof HTMLSelectElement)) e.value = s;
  }, [v]);
  return ref;
}
export function Campo({ value, ...p }: ComponentProps<'input'>) {
  const ref = useValor<HTMLInputElement>(value);
  return <input ref={ref} defaultValue={value as string} {...p} />;
}
export function Area({ value, ...p }: ComponentProps<'textarea'>) {
  const ref = useValor<HTMLTextAreaElement>(value);
  return <textarea ref={ref} defaultValue={value as string} {...p} />;
}
export function Check({ checked, ...p }: ComponentProps<'input'>) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current && checked != null) ref.current.checked = !!checked;
  });
  return <input {...p} ref={ref} type="checkbox" defaultChecked={!!checked} />;
}

/* As telas marcam a opção com `selected`, como no HTML; aqui isso vira o valor do campo. */
function opcoes(ch: ReactNode, out: { n: ReactNode[]; sel?: string }) {
  Children.forEach(ch, (c) => {
    if (!isValidElement(c)) return;
    const props = c.props as any;
    if (c.type !== 'option') return opcoes(props.children, out);
    const { selected, value, children } = props;
    const txt = Array.isArray(children) ? children.join('') : String(children ?? '');
    const v = value ?? txt;
    if (selected) out.sel = v;
    out.n.push(
      <option key={v + '·' + out.n.length} value={v}>
        {children}
      </option>,
    );
  });
  return out;
}
export function Select({ children, ...p }: ComponentProps<'select'>) {
  const { n, sel } = opcoes(children, { n: [] });
  const ref = useValor<HTMLSelectElement>(p.multiple ? undefined : (sel ?? (n[0] as any)?.props.value));
  return (
    <select ref={ref} defaultValue={p.multiple ? undefined : sel} {...p}>
      {n}
    </select>
  );
}

/** Trecho da gaveta que acompanha o estado. A gaveta é montada uma vez, e os links das imagens chegam depois. */
export function Vivo({ children }: { children: () => ReactNode }) {
  useEstado();
  return <>{children()}</>;
}
