const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const assinar = async (segredo, dado) => {
  const k = await crypto.subtle.importKey('raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(dado)));
};
export const iguais = async (a, b) => {
  const [x, y] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b))
  ]);
  return crypto.subtle.timingSafeEqual(x, y);
};
export const criarSessao = async (env) => {
  const exp = String(Date.now() + 7 * 864e5);
  return exp + '.' + (await assinar(env.SESSION_SECRET, exp));
};
export const sessaoValida = async (req, env) => {
  const m = /(?:^|;\s*)sessao=([^;]+)/.exec(req.headers.get('cookie') || '');
  if (!m || !env.SESSION_SECRET) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return iguais(sig, await assinar(env.SESSION_SECRET, exp));
};
export const cookie = (v, maxAge) => `sessao=${v}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
export const origemOk = (req) => req.headers.get('origin') === new URL(req.url).origin;
export const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra }
  });
