import type { AppSnapshot } from '../types';
import { parseSnapshot, snapshotToText } from './storage';

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function createTransferLink(snapshot: AppSnapshot): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#sync=${toBase64Url(snapshotToText(snapshot))}`;
}

export function readTransferLink(hash = window.location.hash): AppSnapshot | null {
  if (!hash.startsWith('#sync=')) return null;
  const payload = hash.slice('#sync='.length);
  if (!payload) return null;
  return parseSnapshot(fromBase64Url(payload));
}

export function downloadSnapshot(snapshot: AppSnapshot): void {
  const blob = new Blob([snapshotToText(snapshot)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `zhixing-backup-${snapshot.exportedAt.slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

