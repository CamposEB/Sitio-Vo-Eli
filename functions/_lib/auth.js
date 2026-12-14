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
const hashAntigo = async (senha) => b64u(await crypto.subtle.digest('SHA-256', enc.encode(senha)));
export const hashSenha = async (senha) => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256
  );
  return `p2$100000$${b64u(salt)}$${b64u(bits)}`;
};
export const verificarSenha = async (senha, hash) => {
  if (!hash.startsWith('p2$')) return iguais(await hashAntigo(senha), hash);
  const [, iteracoes, salt, esperado] = hash.split('$');
  const rounds = Number(iteracoes);
  if (!Number.isInteger(rounds) || rounds < 100000 || rounds > 500000 || !salt || !esperado) return false;
  const base64Salt = salt.replace(/-/g, '+').replace(/_/g, '/');
  const bytesSalt = Uint8Array.from(
    atob(base64Salt + '='.repeat((4 - base64Salt.length % 4) % 4)),
    (c) => c.charCodeAt(0)
  );
  const key = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: bytesSalt, iterations: rounds, hash: 'SHA-256' },
    key,
    256
  );
  return iguais(b64u(bits), esperado);
};
export const criarSessaoUsuario = async (env, usuario) => {
  const payload = `${Date.now() + 7 * 864e5}~${usuario}`;
  return payload + '~' + (await assinar(env.SESSION_SECRET, payload));
};
export const usuarioSessao = async (req, env) => {
  const m = /(?:^|;\s*)sessao=([^;]+)/.exec(req.headers.get('cookie') || '');
  if (!m || !env.SESSION_SECRET) return '';
  const [exp, usuario, sig] = m[1].split('~');
  if (!exp || !usuario || !sig || Number(exp) < Date.now()) return '';
  return await iguais(sig, await assinar(env.SESSION_SECRET, `${exp}~${usuario}`)) ? usuario : '';
};
export const sessaoValida = async (req, env) => Boolean(await usuarioSessao(req, env));
export const cookie = (v, maxAge) => `sessao=${v}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
export const origemOk = (req) => req.headers.get('origin') === new URL(req.url).origin;
export const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra }
  });
