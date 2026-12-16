import { collection, db, doc, getDocs, query, setDoc, where } from '@/lib/firebase';
import type { McpTokenRecord } from '@/types';

const bytesToHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export async function sha256HexBrowser(raw: string): Promise<string> {
  const encoded = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return bytesToHex(new Uint8Array(digest));
}

export function generateRawMcpToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return `mg_${bytesToHex(bytes)}`;
}

export async function createMcpToken(
  uid: string,
  label: string,
  allowDelete: boolean
): Promise<{ rawToken: string; record: McpTokenRecord }> {
  const trimmedLabel = label.trim() || 'Personal Agent';
  const rawToken = generateRawMcpToken();
  const hash = await sha256HexBrowser(rawToken);
  const createdAt = new Date().toISOString();
  const prefix = rawToken.slice(0, 11);

  const payload = {
    uid,
    label: trimmedLabel,
    prefix,
    allowDelete,
    createdAt,
    lastUsedAt: null,
    revokedAt: null,
  };

  await setDoc(doc(db, 'mcpTokens', hash), payload);

  return {
    rawToken,
    record: { id: hash, ...payload },
  };
}

export async function listMcpTokens(uid: string): Promise<McpTokenRecord[]> {
  const q = query(collection(db, 'mcpTokens'), where('uid', '==', uid));
  const snap = await getDocs(q);
  const items: McpTokenRecord[] = [];
  snap.forEach((docSnap) => {
    const data = docSnap.data() as Omit<McpTokenRecord, 'id'>;
    if (!data.revokedAt) {
      items.push({ id: docSnap.id, ...data });
    }
  });
  return items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function revokeMcpToken(tokenHash: string): Promise<void> {
  await setDoc(
    doc(db, 'mcpTokens', tokenHash),
    { revokedAt: new Date().toISOString() },
    { merge: true }
  );
}

export function getMcpEndpointUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'https://mornigami.vercel.app/api/mcp';
    }
    return `${window.location.origin}/api/mcp`;
  }
  return 'https://mornigami.vercel.app/api/mcp';
}

export function buildMcpClientConfig(rawToken: string, endpointUrl = getMcpEndpointUrl()): string {
  return JSON.stringify(
    {
      mcpServers: {
        mornigami: {
          url: endpointUrl,
          headers: {
            Authorization: `Bearer ${rawToken}`,
          },
        },
      },
    },
    null,
    2
  );
}
