#!/usr/bin/env node
/**
 * Sincroniza o catálogo a partir da loja atual (reapta.com.br, Nuvemshop).
 *
 * Uso:
 *   npm run sync:catalog              -> baixa dados + imagens
 *   npm run sync:catalog -- --no-img  -> só os dados
 *
 * Saídas:
 *   src/data/catalog.json            -> produtos estruturados (fonte única do site)
 *   public/images/produtos/*.webp    -> fotos dos produtos (640px)
 *
 * Regra do projeto (doc. seção 5.7): nada aqui é inventado. Tudo vem da loja.
 * Campos que precisam de revisão humana ficam marcados (ex.: alt.revisado = false).
 */
import { mkdir, writeFile, readFile, access } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = 'https://www.reapta.com.br'
const UA = 'Mozilla/5.0 (reapta-site sync; projeto academico)'
const DOWNLOAD_IMAGES = !process.argv.includes('--no-img')
const IMG_DIR = join(ROOT, 'public/images/produtos')
const OUT = join(ROOT, 'src/data/catalog.json')

/**
 * Categorias do site novo (wireframe "2. Produtos") -> categorias da loja atual.
 * As categorias "outlet-*" e "contensao-de-paciente-em-surto" estão vazias na loja
 * atual (edge case "categoria sem produtos") e por isso não entram no menu.
 */
const CATEGORIES = [
  { slug: 'bolsas-inclusivas', name: 'Bolsas inclusivas', source: ['bolsas-inclusivas'] },
  { slug: 'transferencia-e-apoio', name: 'Transferência e apoio', source: ['cintas-de-transferencia-e-apoio'] },
  { slug: 'cuidados-pessoais', name: 'Cuidados pessoais', source: ['cuidados-pessoais'] },
  { slug: 'home-care', name: 'Linha Home Care', source: ['linha-home-care'] },
  { slug: 'infantil', name: 'Linha infantil', source: ['linha-infantil'] },
  { slug: 'luvas-inclusivas', name: 'Luvas inclusivas', source: ['luva-para-preensao-palmar'] },
  { slug: 'cadeira-de-rodas', name: 'Cadeira de rodas', source: ['colete'] },
  { slug: 'cintos-e-kits', name: 'Cintos e kits de contenção', source: ['cintos'] },
]

/** Produtos que existem na loja mas não estão em nenhuma categoria (links órfãos). */
const ORPHAN_FALLBACK = [
  [/luva/i, 'luvas-inclusivas'],
  [/contensor de pern|tornozelo/i, 'cadeira-de-rodas'],
  [/conten[cç][aã]o mec|restritor|kit de conten/i, 'cintos-e-kits'],
  [/bolsa/i, 'bolsas-inclusivas'],
]

/** Ajustes de categoria: a categoria "colete" da loja mistura itens que não são de cadeira de rodas. */
const CATEGORY_FIX = [
  { match: /t[aá]bua|bolsa/i, remove: 'cadeira-de-rodas' },
  { match: /capa para t[aá]bua/i, remove: 'cadeira-de-rodas', add: 'transferencia-e-apoio' },
]

/**
 * Revisão de texto (auditoria, docs/04): corrige erros de digitação da loja,
 * tira CAIXA ALTA e frases de pressão. Não muda o sentido de nada.
 */
const TYPOS = [
  [/\bdefi[eê]ncia\b/gi, 'deficiência'],
  [/\bdezenho\b/gi, 'desenho'],
  [/\bobejtos\b/gi, 'objetos'],
  [/\btranfer[eê]ncias\b/gi, 'transferências'],
  [/\bmec[aâ]ncia\b/gi, 'mecânica'],
  [/\bimperve[aá]vel\b/gi, 'impermeável'],
  [/\bimpermer[aá]vel\b/gi, 'impermeável'],
  [/\bcontens[aã]o\b/gi, 'contenção'],
  [/\balimenta[cç][aã]oimperme/gi, 'alimentação impermeá'],
]
const PRESSURE = /(estoques? (s[aã]o )?limitados?|enquanto voc[eê] pode|n[aã]o perca|[uú]ltimas unidades)/i

function cleanText(text) {
  let t = text
  const letters = t.replace(/[^A-Za-zÀ-ÿ]/g, '')
  if (letters.length > 12 && letters === letters.toUpperCase()) t = t.charAt(0) + t.slice(1).toLowerCase()
  for (const [re, fix] of TYPOS) t = t.replace(re, (m) => (m[0] === m[0].toUpperCase() ? fix[0].toUpperCase() + fix.slice(1) : fix))
  return t.replace(/\binpi\b/gi, 'INPI')
}

const SECTION_HEADINGS = [
  ['caracteristicas', /^caracter[ií]sticas( e especifica[cç][oõ]es)?|^especifica[cç][oõ]es/i],
  ['indicacao', /^indica[cç](ão|ões|ao|oes)/i],
  ['material', /^materia(l|is)/i],
  ['medidas', /^medidas/i],
  ['tamanhos', /^tamanhos?\b/i],
  ['uso', /^(modo de uso|como usar|instru[cç][oõ]es)/i],
  ['cuidados', /^(cuidados|higieniza[cç][aã]o|lavagem)/i],
  ['faq', /^d[uú]vidas frequentes/i],
  ['observacao', /^(observa[cç][aã]o|obs\b)/i],
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(url, { binary = false, tries = 3 } = {}) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return binary ? Buffer.from(await res.arrayBuffer()) : await res.text()
    } catch (err) {
      if (i === tries - 1) throw new Error(`${url}: ${err.message}`)
      await sleep(800 * (i + 1))
    }
  }
}

const ACCENTS = { acute: '́', grave: '̀', tilde: '̃', circ: '̂', uml: '̈', cedil: '̧' }
const NAMED = {
  ordm: 'º',
  ordf: 'ª',
  deg: '°',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
  times: '×',
  frac12: '½',
}

const decode = (s) =>
  s
    .replace(/&([a-zA-Z])(acute|grave|tilde|circ|uml|cedil);/g, (_, l, a) => (l + ACCENTS[a]).normalize('NFC'))
    .replace(/&([a-z0-9]+);/g, (m, n) => NAMED[n] ?? m)
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')

const htmlToLines = (html) =>
  decode(
    html
      .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/h\d>|<\/div>/gi, '\n')
      .replace(/<li[^>]*>/gi, '- ')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

const productLinks = (html) => [
  ...new Set([...html.matchAll(/https:\/\/www\.reapta\.com\.br\/produtos\/([a-z0-9-]+)\//g)].map((m) => m[1]).filter((s) => s !== 'page')),
]

/** Separa a descrição livre da loja em seções (Indicação, Medidas, Material...). */
function structure(lines) {
  const intro = []
  const sections = {}
  const flags = { sobEncomenda: false, entregaImediata: false, prazoEncomenda: null }
  let current = null
  for (let raw of lines) {
    if (/^entrega imediata\.?$/i.test(raw)) {
      flags.entregaImediata = true
      continue
    }
    if (/por encomenda/i.test(raw)) {
      flags.sobEncomenda = true
      continue
    }
    const prazo = raw.match(/^prazo de (\d+) dias/i)
    if (prazo) {
      flags.prazoEncomenda = Number(prazo[1])
      continue
    }

    const heading = SECTION_HEADINGS.find(([, re]) => re.test(raw))
    if (heading) {
      current = heading[0]
      sections[current] ??= []
      // "OBS: Tamanho único ajustável." -> conteúdo na mesma linha
      const rest = raw
        .replace(heading[1], '')
        .replace(/^[^:]*:\s*/, '')
        .trim()
      if (rest && raw.includes(':')) sections[current].push(rest)
      continue
    }
    const line = cleanText(
      raw
        .replace(/^[-•]\s*/, '')
        .replace(/;$/, '')
        .trim(),
    )
    if (!line || PRESSURE.test(line)) continue
    if (current) sections[current].push(line)
    else intro.push(line)
  }

  // Dúvidas frequentes no formato "P: ... / R: ..."
  let faq = []
  if (sections.faq) {
    let q = null
    for (const l of sections.faq) {
      if (/^p\s*:/i.test(l)) q = l.replace(/^p\s*:\s*/i, '')
      else if (/^r\s*:/i.test(l) && q) {
        faq.push({ pergunta: q, resposta: l.replace(/^r\s*:\s*/i, '') })
        q = null
      } else if (faq.length) faq[faq.length - 1].resposta += ' ' + l
    }
    delete sections.faq
  }
  return { intro, sections, faq, flags }
}

async function parseProduct(slug) {
  const html = await get(`${BASE}/produtos/${slug}/`)
  const idMatch = html.match(/data-store="product-description-(\d+)"/)
  if (!idMatch) return null // página fora do ar ou redirecionada (link quebrado)
  const id = idMatch[1]
  const cut = idMatch.index

  const ogTitle = decode(html.match(/og:title" content="([^"]*)"/)?.[1] ?? slug)
  const [name, codRaw] = ogTitle.split(/\s*\|\s*Cod\.?\s*/i)

  const descHtml = html.slice(cut).match(/<div class="product-description user-content">([\s\S]*?)<\/div>\s*<\/div>/)?.[1] ?? ''
  const { intro, sections, faq, flags } = structure(htmlToLines(descHtml))

  const variantsRaw = html.match(/data-variants="([^"]*)"/)?.[1]
  let variants = []
  if (variantsRaw) {
    const all = JSON.parse(decode(variantsRaw))
    variants = all
      .filter((v) => String(v.product_id) === id)
      .map((v) => ({
        id: String(v.id ?? v.product_id),
        opcoes: [v.option0, v.option1, v.option2].filter(Boolean),
        preco: v.price_number,
        precoOriginal: v.compare_at_price_number && v.compare_at_price_number > v.price_number ? v.compare_at_price_number : null,
        estoque: typeof v.stock === 'number' ? v.stock : null,
        disponivel: Boolean(v.available),
      }))
  }

  const head = html.slice(0, cut)
  let hashes = [
    ...new Set([...head.matchAll(/\/stores\/001\/631\/980\/products\/([a-z0-9-]+?)-(?:1024-1024|640-0)\.webp/g)].map((m) => m[1])),
  ]
  if (!hashes.length) {
    const og = html.match(/og:image" content="[^"]*\/products\/([a-z0-9-]+?)-\d+-\d+\.webp/)
    if (og) hashes = [og[1]]
  }

  return { id, slug, name: cleanText(name.trim()), codigo: codRaw?.trim() ?? null, intro, sections, faq, flags, variants, hashes }
}

async function exists(p) {
  try {
    await access(p)
    return true
  } catch {
    return false
  }
}

async function main() {
  console.log('> Lendo categorias da loja atual...')
  const membership = new Map() // slug do produto -> categorias novas
  const allSlugs = new Set()
  for (const cat of CATEGORIES) {
    for (const src of cat.source) {
      const html = await get(`${BASE}/${src}/`)
      for (const p of productLinks(html)) {
        allSlugs.add(p)
        membership.set(p, [...new Set([...(membership.get(p) ?? []), cat.slug])])
      }
    }
  }
  for (let page = 1; page <= 5; page++) {
    const html = await get(`${BASE}/produtos/page/${page}/`).catch(() => '')
    const links = productLinks(html)
    if (!links.length) break
    links.forEach((l) => allSlugs.add(l))
  }
  productLinks(await get(BASE)).forEach((l) => allSlugs.add(l))

  console.log(`> ${allSlugs.size} links de produto encontrados. Baixando páginas...`)
  const products = []
  const broken = []
  for (const slug of [...allSlugs].sort()) {
    try {
      const p = await parseProduct(slug)
      if (!p) {
        broken.push(slug)
        continue
      }
      products.push(p)
    } catch (err) {
      broken.push(slug)
      console.warn('  ! falhou:', err.message)
    }
  }

  // Remove duplicados (mesmo id publicado com dois slugs)
  const byId = new Map()
  for (const p of products) if (!byId.has(p.id)) byId.set(p.id, p)

  if (DOWNLOAD_IMAGES) await mkdir(IMG_DIR, { recursive: true })
  const catalog = []
  for (const p of byId.values()) {
    let cats = membership.get(p.slug) ?? []
    if (!cats.length) {
      const hit = ORPHAN_FALLBACK.find(([re]) => re.test(p.name))
      cats = hit ? [hit[1]] : []
    }
    for (const fix of CATEGORY_FIX) {
      if (!fix.match.test(p.name)) continue
      cats = cats.filter((c) => c !== fix.remove)
      if (fix.add && !cats.includes(fix.add)) cats.push(fix.add)
    }
    const imagens = []
    for (const [i, hash] of p.hashes.slice(0, 8).entries()) {
      const file = `${p.slug}-${i + 1}.webp`
      const small = `${p.slug}-${i + 1}-320.webp` // versão leve para celular (srcset)
      const cdn = (size) => `https://acdn-us.mitiendanube.com/stores/001/631/980/products/${hash}-${size}-0.webp`
      if (DOWNLOAD_IMAGES) {
        try {
          if (!(await exists(join(IMG_DIR, file)))) await writeFile(join(IMG_DIR, file), await get(cdn(640), { binary: true }))
        } catch (err) {
          console.warn('  ! imagem falhou:', err.message)
          continue
        }
        try {
          if (!(await exists(join(IMG_DIR, small)))) await writeFile(join(IMG_DIR, small), await get(cdn(320), { binary: true }))
        } catch {
          /* sem versão pequena: o site usa a de 640px */
        }
      }
      imagens.push({
        src: `images/produtos/${file}`,
        ...((await exists(join(IMG_DIR, small))) ? { srcPequena: `images/produtos/${small}` } : {}),
        // Texto alternativo provisório: a equipe de QA/Acessibilidade deve trocar
        // por uma descrição real da foto e marcar revisado = true (História 2.2).
        alt: `${p.name} — foto ${i + 1}`,
        revisado: false,
      })
    }
    const { hashes: _h, ...rest } = p
    catalog.push({ ...rest, categorias: cats, imagens })
  }
  catalog.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

  const previous = (await exists(OUT)) ? JSON.parse(await readFile(OUT, 'utf8')) : null
  await mkdir(dirname(OUT), { recursive: true })
  await writeFile(
    OUT,
    JSON.stringify(
      {
        fonte: BASE,
        sincronizadoEm: new Date().toISOString(),
        categorias: CATEGORIES.map(({ slug, name }) => ({ slug, name })),
        linksQuebrados: broken,
        produtos: catalog,
      },
      null,
      2,
    ) + '\n',
  )
  console.log(`> ${catalog.length} produtos salvos em src/data/catalog.json`)
  if (previous) console.log(`  (antes: ${previous.produtos.length})`)
  if (broken.length) console.log(`> Links quebrados na loja atual: ${broken.join(', ')}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
