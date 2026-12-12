'use client'

import { useEffect, useMemo, useState } from 'react'
import { useApp, api } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge as BadgeUI } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { ThemeToggle } from './ThemeToggle'
import { SobreEscolaButton } from './SobreEscolaButton'
import { toast } from 'sonner'
import { Search, Users, BookOpen, Trophy, Bot, ChevronRight, Volume2 } from 'lucide-react'
import { Logo } from './Logo'

interface DemoUser {
  id: string; email: string; name: string; role: string
  turno?: string | null; turma?: { nome: string; ano: string } | null
}

const ROLE_LABEL: Record<string, { label: string; color: string }> = {
  ALUNO: { label: 'Aluno', color: 'bg-emerald-100 text-emerald-800' },
  PROFESSOR: { label: 'Professor', color: 'bg-amber-100 text-amber-800' },
  BIBLIOTECARIO: { label: 'Bibliotecário', color: 'bg-teal-100 text-teal-800' },
  COORDENACAO: { label: 'Coordenação', color: 'bg-rose-100 text-rose-800' },
  ADMIN: { label: 'Admin', color: 'bg-slate-200 text-slate-800' },
}

export function LoginScreen() {
  const { setUser } = useApp()
  const [users, setUsers] = useState<DemoUser[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [entrando, setEntrando] = useState<string | null>(null)

  useEffect(() => {
    const els = document.querySelectorAll('.ev-reveal')
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return }
    const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.05, rootMargin: '0px 0px -6% 0px' })
    els.forEach(e => io.observe(e))
    const fallback = window.setTimeout(() => {
      els.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) e.classList.add('in') })
    }, 1800)
    return () => { window.clearTimeout(fallback); io.disconnect() }
  }, [])

  useEffect(() => {
    api<{ users: DemoUser[] }>('/api/auth/login')
      .then((d) => { setUsers(d.users); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtrados = useMemo(() => {
    if (!busca.trim()) return users
    const q = busca.toLowerCase()
    return users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
  }, [users, busca])

  async function entrar(u: DemoUser) {
    setEntrando(u.id)
    try {
      const data = await api<{ user: any }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: u.email }),
      })
      setUser(data.user)
      toast.success(`Bem-vindo, ${data.user.name.split(' ')[0]}!`)
    } catch (e: any) {
      toast.error(e.message || 'Erro ao entrar')
    } finally {
      setEntrando(null)
    }
  }

  return (
    <div data-escola-landing="true" className="min-h-screen flex flex-col bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo className="ev-logo w-11 h-11 shrink-0" />
            <div>
              <h1 className="text-lg font-extrabold tracking-tight leading-tight">Escola Viva</h1>
              <p className="hidden sm:block text-[13px] text-muted-foreground">Portal Escolar Inteligente · Demonstração pública</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Sons só na landing: a camada (landing-sounds.ts) liga neste
                botão do header; dentro do app não há som nem botão. */}
            <button
              id="luke-sound-toggle"
              type="button"
              aria-label="Desativar sons da interface"
              title="Sons da interface"
              className="w-11 h-11 inline-flex items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground transition-colors aria-[pressed=false]:opacity-50"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
            </button>
            <SobreEscolaButton />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 flex-1">
        <div className="max-w-4xl mx-auto">
          {/* Hero coreografado: palavra a palavra, depois subtítulo, chips e marquee */}
          <div className="relative text-left mb-10 pt-4 sm:pt-8">
            <div aria-hidden="true" className="ev-blob w-56 h-56 -top-10 -right-8 bg-emerald-300/30 dark:bg-emerald-500/15" />
            <div aria-hidden="true" className="ev-blob w-32 h-32 top-32 -left-12 bg-amber-300/40 dark:bg-amber-500/15" style={{ animationDelay: '-6s' }} />
            <p className="ev-seq relative text-[13px] font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-4" style={{ ['--i' as any]: 0 }}>
              Escola Viva · Portal Escolar Inteligente
            </p>
            <h2 className="relative font-extrabold tracking-tight leading-[1.04] text-[clamp(1.95rem,9vw,4.3rem)] mb-5 max-w-[16ch]">
              {['Uma', 'plataforma', 'escolar', 'que'].map((w, i) => (
                <span key={w} className="ev-word" style={{ ['--i' as any]: i }}><span>{w}&nbsp;</span></span>
              ))}
              <span className="ev-word text-emerald-700 dark:text-emerald-400" style={{ ['--i' as any]: 4 }}>
                <span className="ev-underline">gamifica&nbsp;o&nbsp;aprendizado</span>
              </span>
            </h2>
            <p className="ev-seq relative text-lg leading-relaxed text-muted-foreground max-w-[56ch]" style={{ ['--i' as any]: 1 }}>
              Avisos, assistente de IA, XP com rankings semanais, badges, loja de avatares,
              biblioteca com resumos e caça aos bugs — a escola inteira em um só lugar.
            </p>
            <div className="relative flex flex-wrap items-center gap-2 mt-6">
              {[
                { icon: Users, label: 'Alunos e equipe' },
                { icon: Trophy, label: 'Rankings por turno e turma' },
                { icon: Bot, label: 'IA com limite diário' },
                { icon: BookOpen, label: 'Badges e contribuições' },
              ].map(({ icon: Icon, label }, i) => (
                <span key={label} className="ev-seq ev-chip inline-flex items-center gap-1.5 text-[13px] font-medium bg-card border rounded-full px-3.5 py-2" style={{ ['--i' as any]: 2 + i }}>
                  <Icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" /> {label}
                </span>
              ))}
            </div>
            <div className="ev-seq ev-marquee relative mt-8 border-y py-3" style={{ ['--i' as any]: 6 }} aria-hidden="true">
              <div className="ev-marquee-track text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {[...Array(2)].map((_, k) => (
                  <span key={k} className="flex gap-10 pr-10">
                    {['XP toda semana', 'Badges colecionáveis', 'Biblioteca viva', 'Caça aos bugs', 'Loja de avatares', 'Ranking da turma'].map(x => <span key={x}>{x} ✦</span>)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Seleção de perfil */}
          <Card className="animate-rise" style={{ animationDelay: '120ms' }}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Escolha um perfil para entrar</CardTitle>
              <CardDescription>
                Demonstração — clique em qualquer perfil para acessar o portal. Sem senha necessária.
              </CardDescription>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <label htmlFor="busca-perfil" className="sr-only">Buscar perfil por nome</label>
                <Input
                  id="busca-perfil"
                  type="search"
                  placeholder="Buscar por nome..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2" role="status" aria-label="Carregando perfis">
                  {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : (
                <ScrollArea className="h-[50vh] pr-4">
                  <div className="space-y-1">
                    {filtrados.map((u, idx) => {
                      const r = ROLE_LABEL[u.role] || ROLE_LABEL.ALUNO
                      return (
                        <button
                          key={u.id}
                          onClick={() => entrar(u)}
                          disabled={!!entrando}
                          className="ev-profile w-full min-h-11 flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-accent/40 hover:border-border active:scale-[0.99] text-left disabled:opacity-55 disabled:cursor-not-allowed group"
                          style={{ ['--i' as any]: Math.min(idx, 12) }}
                        >
                          <div className="w-10 h-10 rounded-full bg-emerald-700 text-amber-50 flex items-center justify-center font-semibold text-sm flex-shrink-0">
                            {u.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-sm truncate">{u.name}</span>
                              <BadgeUI variant="outline" className={`text-[11px] py-0.5 px-1.5 ${r.color}`}>{r.label}</BadgeUI>
                              {u.turno && <span className="text-[11px] text-muted-foreground">{u.turno === 'MANHA' ? 'Manhã' : 'Tarde'}</span>}
                            </div>
                            <span className="text-xs text-muted-foreground truncate block">
                              {u.turma ? `${u.turma.ano} · ${u.turma.nome}` : 'Equipe escolar'}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex-shrink-0" />
                        </button>
                      )
                    })}
                    {filtrados.length === 0 && (
                      <div className="text-center py-12">
                        <p className="text-sm text-muted-foreground">{busca ? `Nenhum perfil encontrado para “${busca}”.` : 'Nenhum perfil disponível no momento.'}</p>
                        <Button variant="outline" className="mt-4" onClick={() => setBusca('')}>Limpar busca</Button>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* Scroll narrativo: o que acontece depois de entrar */}
          <section aria-label="Como funciona" className="mt-14">
            <h3 className="ev-reveal text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">Depois de entrar, a escola ganha vida</h3>
            <p className="ev-reveal text-muted-foreground max-w-[58ch] mb-6" style={{ ['--i' as any]: 1 }}>
              Cada tarefa entregue, resumo aprovado e bug encontrado vira progresso visível para o aluno — e para a turma inteira.
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { icon: Trophy, title: 'XP e ranking', text: 'Pontos por conquistas reais, com ranking semanal por turno e por turma.' },
                { icon: Bot, title: 'IA que ajuda a estudar', text: 'Assistente com limite diário para tirar dúvidas sem fazer a lição pelo aluno.' },
                { icon: BookOpen, title: 'Biblioteca viva', text: 'Resumos escritos pelos alunos, validados e compartilhados com a escola.' },
              ].map(({ icon: Icon, title, text }, i) => (
                <article key={title} className="ev-reveal ev-card bg-card border rounded-2xl p-5" style={{ ['--i' as any]: i }}>
                  <Icon className="w-7 h-7 text-emerald-700 dark:text-emerald-400 mb-3" />
                  <h4 className="font-bold text-lg mb-1.5">{title}</h4>
                  <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t bg-card py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-[13px] text-muted-foreground">
          Escola Viva · Portal Escolar Inteligente · Demonstração (MVP)
        </div>
      </footer>
    </div>
  )
}
