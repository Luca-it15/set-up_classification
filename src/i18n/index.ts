import { useSyncExternalStore } from 'react';
import { messages } from './messages.ts';
export const LANGUAGES = [
  {code:'it', label:'Italiano', locale:'it-IT'},
  {code:'en', label:'English', locale:'en-US'},
  {code:'es', label:'Español', locale:'es-ES'},
  {code:'fr', label:'Français', locale:'fr-FR'},
  {code:'de', label:'Deutsch', locale:'de-DE'},
  {code:'pt', label:'Português', locale:'pt-PT'}
];
export const normalizeLanguage = (value: unknown) => LANGUAGES.some(item=>item.code===value) ? String(value) : 'it';
let language = 'it';
const listeners = new Set<() => void>();
export function setLanguage(value: unknown) {
  const next = normalizeLanguage(value);
  if (language === next) return;
  language = next;
  for (const notify of listeners) notify();
}
const subscribe = (notify: () => void) => { listeners.add(notify); return () => listeners.delete(notify); };
export const useLanguage = () => useSyncExternalStore(subscribe, () => language, () => 'it');
export const getLocale = () => LANGUAGES.find(item=>item.code===language)?.locale??'it-IT';
// Translate UI catalog entries only. Unknown strings and evidence remain literal.
export function t(source: string) {
  if (typeof source !== 'string' || language === 'it') return source;
  const index = LANGUAGES.findIndex(item=>item.code===language) - 1;
  return (messages as Record<string,string[]>)[source]?.[index] || source;
}
