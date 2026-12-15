import { downloadRoute } from './download-route.mjs';

const installer = /^\/download\/(yanzu-toolbox-\d+(?:\.\d+){2,3}\.exe)$/;

function parseRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const length = Math.min(Number(match[2]), size);
    return length > 0 ? { offset: size - length, length } : null;
  }
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { offset: start, length: end - start + 1 } : null;
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/download-route') return downloadRoute(request);
    const match = installer.exec(pathname);
    if (!match) return env.ASSETS.fetch(request);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const filename = match[1];
    const fail = (message, status) => new Response(message, { status, headers: { 'Cache-Control': 'no-store' } });
    try {
      const metadata = await env.INSTALLERS.head(filename);
      if (!metadata) return fail('Installer not found', 404);
      const headers = new Headers({
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=3600',
        'Accept-Ranges': 'bytes',
        'Content-Length': String(metadata.size),
        'ETag': metadata.httpEtag,
        'Last-Modified': metadata.uploaded.toUTCString(),
      });
      if (request.method === 'HEAD') return new Response(null, { headers });
      let range;
      const rangeHeader = request.headers.get('Range');
      const ifRange = request.headers.get('If-Range');
      if (rangeHeader && (!ifRange || ifRange === metadata.httpEtag || ifRange === headers.get('Last-Modified'))) {
        range = parseRange(rangeHeader, metadata.size);
        if (!range) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${metadata.size}`, 'Cache-Control': 'no-store' } });
        headers.set('Content-Length', String(range.length));
        headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${metadata.size}`);
      }
      const object = await env.INSTALLERS.get(filename, { onlyIf: { etagMatches: metadata.etag }, ...(range ? { range } : {}) });
      if (!object) return fail('Installer not found', 404);
      if (!object.body) return fail('Installer changed, please retry', 503);
      return new Response(object.body, { status: range ? 206 : 200, headers });
    } catch {
      return fail('Download temporarily unavailable', 502);
    }
  },
};
