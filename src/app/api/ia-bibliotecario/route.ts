import { NextRequest, NextResponse } from 'next/server'
import { db, garantirBanco } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { chat } from '@/lib/ia'

// POST /api/ia-bibliotecario -> bibliotecário envia foto de resumo e IA analisa
/* 🚦 Limite diário de IA (generoso) — mantém o site grátis no ar */
const LIMITE_DIA = 40;
const _HITS = new Map();
function limiteEstourado(req: Request): boolean {
  const hoje = new Date().toISOString().slice(0, 10);
  for (const k of [..._HITS.keys()]) if (!k.startsWith(hoje)) _HITS.delete(k);
  const ip = String(req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "anon";
  const k = hoje + ":" + ip;
  const n = _HITS.get(k) || 0;
  if (n >= LIMITE_DIA) return true;
  _HITS.set(k, n + 1);
  return false;
}

export async function POST(req: NextRequest) {
  if (limiteEstourado(req)) return NextResponse.json({ erro: "Limite diário de IA atingido (40/dia) — volta amanhã! 💙" }, { status: 429 });
  await garantirBanco()
  let user
  try { user = await requireRole(['BIBLIOTECARIO', 'COORDENACAO', 'ADMIN']) } catch {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }
  const { imagemBase64, livroTitulo, alunoNome } = await req.json()
  if (!imagemBase64 || typeof imagemBase64 !== 'string') {
    return NextResponse.json({ error: 'Imagem obrigatória' }, { status: 400 })
  }
  if (imagemBase64.length > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'Imagem muito grande (máx. 5MB)' }, { status: 400 })
  }
  // aceita data URL pronta ou base64 puro (assume JPEG, formato típico de foto)
  const imagemUrl = imagemBase64.startsWith('data:image/')
    ? imagemBase64
    : `data:image/jpeg;base64,${imagemBase64}`

  const prompt = `Você é um assistente da bibliotecária da escola. Analise a foto do resumo do livro "${livroTitulo || 'não identificado'}" enviado pela aluna(o) ${alunoNome || 'não identificado(a)'}.

Responda APENAS um JSON válido no formato:
{
  "resumoExtraido": "transcrição do resumo que está na imagem (mantenha o texto do aluno)",
  "qualidade": "ALTA | MEDIA | BAIXA",
  "parecer": "string curta com observação sobre o resumo (clareza, organização, profundidade)",
  "recomendaXP": número 0-50,
  "recomendaMoedinhas": número 0-30
}

Critérios:
- ALTA: resumo bem escrito, organizado, demonstra leitura real.
- MEDIA: resumo básico, mas demonstra leitura.
- BAIXA: resumo vago, copiado de fonte externa, ou sem demonstrar leitura.

Se não conseguir ler a imagem, retorne qualidade BAIXA e recomendaXP 0.`

  try {
    // imagem vai como content multimodal (mesmo formato de /api/ia) —
    // chat() não tem opção imagemBase64/json; temImagem escolhe o modelo vision
    const resposta = await chat(
      [
        { role: 'system', content: prompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Analise a foto do resumo em anexo.' },
            { type: 'image_url', image_url: { url: imagemUrl } },
          ],
        },
      ],
      { temperature: 0.3, maxTokens: 800, temImagem: true }
    )
    const texto = resposta.content || ''
    // Tenta parsear como JSON
    let parsed: any = null
    try {
      const match = texto.match(/\{[\s\S]*\}/)
      parsed = match ? JSON.parse(match[0]) : null
    } catch {}
    if (!parsed) {
      return NextResponse.json({
        resumoExtraido: '',
        qualidade: 'MEDIA',
        parecer: texto.slice(0, 300),
        recomendaXP: 20,
        recomendaMoedinhas: 10,
      })
    }
    return NextResponse.json(parsed)
  } catch (err: any) {
    console.error('[ia-bibliotecario] erro:', err?.message || err)
    return NextResponse.json({ error: 'Não foi possível analisar a imagem agora.' }, { status: 502 })
  }
}
