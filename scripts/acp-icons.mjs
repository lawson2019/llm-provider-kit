/**
 * 把 acp.json 里指向仓库 assets/acp-icons/ 的图标内嵌为 data URI，
 * 让 demo/index.html 与 acp/index.html 单文件离线可用，不依赖外链图源。
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const MIME = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

export function embedAcpIcons(acp, repoRoot) {
  let embedded = 0;
  const missing = [];
  const walk = (item) => {
    const url = item?.icon?.url;
    if (!url || url.startsWith('data:')) return;
    const match = url.match(/\/assets\/acp-icons\/(.+)$/);
    if (!match) return;
    const file = path.join(repoRoot, 'assets/acp-icons', match[1]);
    if (!existsSync(file)) {
      missing.push(match[1]);
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] ?? 'application/octet-stream';
    item.icon = {
      ...item.icon,
      url: `data:${type};base64,${readFileSync(file).toString('base64')}`,
    };
    embedded += 1;
  };
  for (const item of [...(acp.agents ?? []), ...(acp.clients ?? [])]) walk(item);
  return { embedded, missing };
}
