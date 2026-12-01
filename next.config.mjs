/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  /* Só scripts do próprio site. Efeito: a barra da Vercel (que vem de
     https://vercel.live) não carrega nas páginas da ONEfive, nem para quem
     está logado na Vercel. Se um dia entrar script de fora (analytics,
     chat), o domínio dele tem de ser acrescentado aqui. */
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [{ key: 'Content-Security-Policy', value: "script-src 'self' 'unsafe-inline'" }],
      },
    ];
  },
};

export default nextConfig;
