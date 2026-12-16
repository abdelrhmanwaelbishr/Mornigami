import { createHash } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';

export interface McpAuthContext {
  uid: string;
  tokenHash: string;
  allowDelete: boolean;
}

export type McpAuthResult =
  | { ok: true; auth: McpAuthContext }
  | { ok: false; status: number; error: string };

export function sha256Hex(raw: string): string {
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

export interface TokenLookupStore {
  getTokenDoc(tokenHash: string): Promise<Record<string, unknown> | null>;
  getUserDoc(uid: string): Promise<Record<string, unknown> | null>;
  touchTokenLastUsed(tokenHash: string, isoNow: string): Promise<void>;
}

export function createFirestoreTokenStore(db: Firestore): TokenLookupStore {
  return {
    async getTokenDoc(tokenHash) {
      const snap = await db.collection('mcpTokens').doc(tokenHash).get();
      return snap.exists ? (snap.data() as Record<string, unknown>) : null;
    },
    async getUserDoc(uid) {
      const snap = await db.collection('users').doc(uid).get();
      return snap.exists ? (snap.data() as Record<string, unknown>) : null;
    },
    async touchTokenLastUsed(tokenHash, isoNow) {
      await db.collection('mcpTokens').doc(tokenHash).set({ lastUsedAt: isoNow }, { merge: true });
    },
  };
}

export async function authenticateMcpRequest(
  request: Request,
  store: TokenLookupStore
): Promise<McpAuthResult> {
  const rawToken = extractBearerToken(request);
  if (!rawToken || !rawToken.startsWith('mg_')) {
    return {
      ok: false,
      status: 401,
      error: 'Missing or invalid Authorization header. Expected: Authorization: Bearer mg_...',
    };
  }

  const tokenHash = sha256Hex(rawToken);
  const tokenDoc = await store.getTokenDoc(tokenHash);
  if (!tokenDoc || typeof tokenDoc.uid !== 'string' || !tokenDoc.uid) {
    return { ok: false, status: 401, error: 'Invalid MCP API key.' };
  }

  if (tokenDoc.revokedAt) {
    return { ok: false, status: 401, error: 'This MCP API key has been revoked.' };
  }

  const userDoc = await store.getUserDoc(tokenDoc.uid);
  if (!userDoc) {
    return { ok: false, status: 401, error: 'Associated Mornigami account not found.' };
  }

  const status = typeof userDoc.status === 'string' ? userDoc.status : 'active';
  if (status === 'deleted' || status === 'suspended' || status === 'banned') {
    return { ok: false, status: 403, error: `Account is ${status}.` };
  }

  // Best-effort timestamp update; never fail an otherwise valid MCP call on telemetry write.
  void store.touchTokenLastUsed(tokenHash, new Date().toISOString()).catch(() => {});

  return {
    ok: true,
    auth: {
      uid: tokenDoc.uid,
      tokenHash,
      allowDelete: Boolean(tokenDoc.allowDelete),
    },
  };
}
