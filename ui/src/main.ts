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

async function bootHttpFallback(root: HTMLElement) {
  const params = new URLSearchParams(window.location.search);
  const key = params.get('key') || '';
  const q = key ? `?key=${encodeURIComponent(key)}` : '';

  const transport: StudioTransport = {
    isMcpApp: false,
    canSendMessage: false,
    async getSession(sessionId?: string) {
      const sep = q ? '&' : '?';
      const sidParam = sessionId ? `${sep}sessionId=${encodeURIComponent(sessionId)}` : '';
      const res = await fetch(`/api/session${q}${sidParam}`);
      return res.json();
    },
    async updateDials(payload: any) {
      const res = await fetch(`/api/update${q}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return res.json();
    },
    async lockDesign(sessionId: string) {
      const res = await fetch(`/api/lock${q}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      return res.json();
    },
    async confirmVeto(ruleId: string, accept: boolean) {
      const res = await fetch(`/api/veto${q}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ruleId, accept }),
      });
      return res.json();
    },
    async removeVeto(ruleId: string) {
      const res = await fetch(`/api/veto${q}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ruleId, accept: false }),
      });
      return res.json();
    },
    async sendChatLockMessage() {
      return false;
    },
    async openExternalPreview(url: string) {
      window.open(url, '_blank', 'noopener');
    },
  };

  const controller = createStudioController(root, transport);
  await controller.load();
}

async function boot() {
  const root = document.getElementById('app')!;
  const inIframe = window.parent && window.parent !== window;

  if (!inIframe && /^https?:$/i.test(window.location.protocol)) {
    await bootHttpFallback(root);
    return;
  }

  const app = new App({ name: 'Design Copilot', version: '0.1.0' }, {});
  let controller: ReturnType<typeof createStudioController> | null = null;
  let pendingSessionId: string | undefined;

  app.ontoolinput = ({ arguments: args }: any) => {
    if (args?.sessionId) {
      pendingSessionId = String(args.sessionId);
    }
  };

  app.ontoolresult = (result: any) => {
    const sid = result?.structuredContent?.sessionId || pendingSessionId;
    if (controller) {
      controller.load(sid);
    } else {
      pendingSessionId = sid;
    }
  };

  app.onhostcontextchanged = (ctx: any) => {
    applyHostContext(ctx);
  };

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
    async updateDials(payload: any) {
      const res: any = await app.callServerTool({
        name: 'app_update_dials',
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
    async sendChatLockMessage(text: string) {
      if (!caps.message) {
        if (caps.updateModelContext) {
          await app
            .updateModelContext({
              content: [{ type: 'text', text }],
            })
            .catch(() => {});
        }
        return false;
      }
      try {
        const res = await app.sendMessage({
          role: 'user',
          content: [{ type: 'text', text }],
        });
        return !res?.isError;
      } catch {
        return false;
      }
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
