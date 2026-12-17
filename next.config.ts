import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // raiz pinada — lockfile solto no diretório pai fazia o Next inferir
  // a workspace errada e quebrar a resolução das fontes do next/font.
  outputFileTracingRoot: __dirname,
  // sem ignoreBuildErrors: erro de tipo quebra o build (tsc limpo desde 2026-12-17)
  reactStrictMode: false,
};

export default nextConfig;
