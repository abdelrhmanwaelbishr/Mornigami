import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { authenticateMcpRequest, createFirestoreTokenStore } from './_lib/auth.js';
import { getAdminDb } from './_lib/firebaseAdmin.js';
import { registerWorkspaceTools } from './_lib/workspaceTools.js';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, Mcp-Session-Id',
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonError(status: number, message: string): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: '2.0',
      error: { code: -32000, message },
      id: null,
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
        ...CORS_HEADERS,
      },
    }
  );
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== 'POST') {
      return jsonError(405, 'Method not allowed. Use POST /api/mcp with Streamable HTTP MCP.');
    }

    let db;
    try {
      db = getAdminDb();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Firebase Admin initialization failed.';
      return jsonError(500, msg);
    }

    const authResult = await authenticateMcpRequest(request, createFirestoreTokenStore(db));
    if (!authResult.ok) {
      return jsonError(authResult.status, authResult.error);
    }

    const server = new McpServer({
      name: 'mornigami',
      version: '1.0.0',
    });

    registerWorkspaceTools(server, {
      uid: authResult.auth.uid,
      allowDelete: authResult.auth.allowDelete,
      db,
    });

    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    try {
      await server.connect(transport);
      const response = await transport.handleRequest(request);
      return withCors(response);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Internal MCP error.';
      return jsonError(500, msg);
    } finally {
      await transport.close().catch(() => {});
      await server.close().catch(() => {});
    }
  },
};
