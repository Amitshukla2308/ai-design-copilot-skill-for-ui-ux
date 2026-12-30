import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import { z } from 'zod';
import { createStudioController, StudioTransport } from './studio';

function applyHostContext(ctx: any) {
  if (!ctx) return;
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
    document.documentElement.setAttribute('data-theme', ctx.theme);
  }
  if (ctx.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

async function parseJsonOrThrow(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Studio request failed (HTTP ${res.status})`);
  }
  return data;
}

async function bootHttpFallback(root: HTMLElement) {
  const params = new URLSearchParams(window.location.search);
  const key = params.get('key') || '';
  const q = key ? `?key=${encodeURIComponent(key)}` : '';

  const postJson = async (path: string, body: any) => {
    const res = await fetch(`${path}${q}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return parseJsonOrThrow(res);
  };

  const transport: StudioTransport = {
    isMcpApp: false,
    canSendMessage: false,
    async getSession(sessionId?: string) {
      const sep = q ? '&' : '?';
      const sidParam = sessionId ? `${sep}sessionId=${encodeURIComponent(sessionId)}` : '';
      const res = await fetch(`/api/session${q}${sidParam}`);
      return parseJsonOrThrow(res);
    },
    newSession: () => postJson('/api/new', {}),
    mutateBlueprint: (payload) => postJson('/api/mutate', payload),
    submitPrompt: (payload) => postJson('/api/prompt', payload),
    lockDesign: (sessionId) => postJson('/api/lock', { sessionId }),
    confirmVeto: (ruleId, accept) => postJson('/api/veto', { ruleId, accept }),
    removeVeto: (ruleId) => postJson('/api/veto/remove', { ruleId }),
    async sendChatMessage() {
      return false;
    },
    async openExternalPreview(url: string) {
      window.open(url, '_blank', 'noopener');
    },
  };

  const controller = createStudioController(root, transport);
  await controller.load();

  // Live SSE sync when external MCP agent calls open_studio or update_studio_section
  if (typeof EventSource !== 'undefined') {
    const es = new EventSource(`/api/events${q}`);
    es.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data || '{}');
        if (msg?.type === 'state' && msg?.source === 'agent') {
          controller.load(msg.sessionId);
        }
      } catch {}
    };
  }
}

async function boot() {
  const root = document.getElementById('app')!;
  const inIframe = window.parent && window.parent !== window;

  if (!inIframe && /^https?:$/i.test(window.location.protocol)) {
    await bootHttpFallback(root);
    return;
  }

  const app = new App({ name: 'Design Copilot', version: '0.2.0' }, {});
  let controller: ReturnType<typeof createStudioController> | null = null;
  let pendingSessionId: string | undefined;

  app.ontoolinput = ({ arguments: args }: any) => {
    if (args?.sessionId) pendingSessionId = String(args.sessionId);
  };

  app.ontoolresult = (result: any) => {
    const sid = result?.structuredContent?.sessionId || pendingSessionId;
    if (controller) controller.load(sid);
    else pendingSessionId = sid;
  };

  app.onhostcontextchanged = (ctx: any) => applyHostContext(ctx);

  await app.connect();
  applyHostContext(app.getHostContext());

  const caps: any = app.getHostCapabilities() || {};

  const transport: StudioTransport = {
    isMcpApp: true,
    canSendMessage: Boolean(caps.message),
    async getSession(sessionId?: string) {
      const res: any = await app.callServerTool({
        name: 'app_get_session',
        arguments: sessionId ? { sessionId } : {},
      });
      return res?.structuredContent;
    },
    async newSession() {
      const res: any = await app.callServerTool({
        name: 'app_new_session',
        arguments: {},
      });
      return res?.structuredContent;
    },
    async mutateBlueprint(payload: any) {
      const res: any = await app.callServerTool({
        name: 'app_mutate_blueprint',
        arguments: payload,
      });
      return res?.structuredContent;
    },
    async submitPrompt(payload: any) {
      const res: any = await app.callServerTool({
        name: 'app_submit_prompt',
        arguments: payload,
      });
      return res?.structuredContent;
    },
    async lockDesign(sessionId: string) {
      const res: any = await app.callServerTool({
        name: 'app_lock_design',
        arguments: { sessionId },
      });
      return res?.structuredContent;
    },
    async confirmVeto(ruleId: string, accept: boolean) {
      const res: any = await app.callServerTool({
        name: 'app_confirm_veto',
        arguments: { ruleId, accept },
      });
      return res?.structuredContent;
    },
    async removeVeto(ruleId: string) {
      const res: any = await app.callServerTool({
        name: 'app_remove_veto',
        arguments: { ruleId },
      });
      return res?.structuredContent;
    },
    async sendChatMessage(text: string) {
      if (caps.message) {
        try {
          const res = await app.sendMessage({
            role: 'user',
            content: [{ type: 'text', text }],
          });
          if (!res?.isError) return true;
        } catch {}
      }
      // Attempt spawning a new background project conversation when invoked from global view
      try {
        const res: any = await (app as any).sendMessage({
          role: 'user',
          content: [{ type: 'text', text }],
          _meta: { 'com.google.antigravity/message': { target: 'new' } },
        });
        if (res && !res.isError) return true;
      } catch {}
      if (caps.updateModelContext) {
        await app.updateModelContext({ content: [{ type: 'text', text }] }).catch(() => {});
      }
      return false;
    },
    async openExternalPreview(url: string) {
      try {
        const auxRes: any = await (app as any).request(
          {
            method: 'com.google.antigravity/toggle-aux-pane',
            params: { tabType: 'browserView', uri: url },
          },
          z.object({ isError: z.boolean().optional() }).passthrough()
        );
        if (!auxRes?.isError) return;
      } catch {}
      if (caps.openLinks) {
        await app.openLink({ url }).catch(() => {});
      }
    },
  };

  controller = createStudioController(root, transport);
  await controller.load(pendingSessionId);
}

boot().catch((err) => {
  const root = document.getElementById('app');
  if (root) {
    root.innerHTML = `<div style="padding:20px;">Studio initialization error: ${String(err?.message || err)}</div>`;
  }
});
