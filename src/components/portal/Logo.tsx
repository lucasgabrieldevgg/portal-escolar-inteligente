// Marca Escola Viva: livro aberto (escola) + estrela âmbar (XP/conquista)
// sobre verde-esmeralda sólido. SVG simples, sem emoji, sem gradiente.
export function Logo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="Escola Viva" className={`${className} shrink-0`}>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="#065f46" />
      <path d="M32 20c-4-4.5-9.5-6-16-5v27c6.5-1 12 .5 16 5 4-4.5 9.5-6 16-5V15c-6.5-1-12 .5-16 5z" fill="#fffbeb" />
      <path d="M32 20v27" stroke="#065f46" stroke-width="2.5" />
      <path d="M20 23c3-.4 6 0 8.5 1.4M20 30c3-.4 6 0 8.5 1.4M44 23c-3-.4-6 0-8.5 1.4M44 30c-3-.4-6 0-8.5 1.4" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M32 6l1.8 4.2L38 12l-4.2 1.8L32 18l-1.8-4.2L26 12l4.2-1.8z" fill="#f59e0b" />
    </svg>
  )
}
