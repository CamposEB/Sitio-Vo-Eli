export async function onRequestGet({ params, env, next }) {
  const nome = String(params.filename || '');
  if (!/^[a-zA-Z0-9._-]+$/.test(nome)) return new Response('Not found', { status: 404 });
  const objeto = await env.MEDIA.get(`assets/${nome}`);
  if (!objeto) return next();
  const headers = new Headers();
  objeto.writeHttpMetadata(headers);
  headers.set('etag', objeto.httpEtag);
  headers.set('cache-control', objeto.httpMetadata?.cacheControl || 'public, max-age=300');
  return new Response(objeto.body, { headers });
}
