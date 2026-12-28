"use client"

import Image from "next/image"
import { useRef, useState, type MouseEvent } from "react"
import { ArrowRight, Check, CheckCircle2, ChevronLeft, Clock3, CreditCard, LayoutGrid, Minus, Plus, RotateCcw, ShoppingBag, Smartphone, Truck } from "lucide-react"
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics"
import { landingLinks } from "@/lib/landing-content"

const products = [
  { id: "burger", category: "Lanches", name: "Smash da casa", description: "Pão, carne, queijo e molho especial", price: 2490, image: "/images/landing/seg-burger.png" },
  { id: "pizza", category: "Pizzas", name: "Pizza de calabresa", description: "Individual, massa artesanal e queijo", price: 2990, image: "/images/landing/seg-pizza.png" },
  { id: "acai", category: "Açaí", name: "Açaí 500 ml", description: "Açaí cremoso com granola", price: 1890, image: "/images/landing/seg-acai.png" },
] as const

const categories = ["Todos", "Lanches", "Pizzas", "Açaí"] as const
type Category = (typeof categories)[number]

type View = "intro" | "menu" | "checkout" | "panel" | "done"
type ProductId = (typeof products)[number]["id"]
type OrderStatus = "novo" | "preparando" | "pronto" | "entrega"
type Fulfillment = "delivery" | "retirada"
const statuses = [
  { id: "novo", label: "Novos pedidos", action: "Aceitar e preparar", next: "preparando", color: "bg-red-500" },
  { id: "preparando", label: "Preparando", action: "Marcar como pronto", next: "pronto", color: "bg-amber-400" },
  { id: "pronto", label: "Prontos", action: "Despachar pedido", next: "entrega", color: "bg-primary" },
  { id: "entrega", label: "Saiu para entrega", action: "Concluir pedido", next: null, color: "bg-sky-400" },
] as const
const money = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
const primary = "btn-glow inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 font-extrabold text-primary-foreground disabled:pointer-events-none disabled:opacity-40"
const secondary = "btn-quiet inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
function event(name: AnalyticsEvent, step?: string) {
  // Analytics is optional: it must never block the demo in restricted browsers.
  try { trackEvent(name, { position: "interactive_demo", step }) } catch {}
}

export function InteractiveDemo() {
  const [view, setView] = useState<View>("intro")
  const [cart, setCart] = useState<Partial<Record<ProductId, number>>>({})
  const [fulfillment, setFulfillment] = useState<Fulfillment>("delivery")
  const [status, setStatus] = useState<OrderStatus>("novo")
  const cartTarget = useRef<HTMLButtonElement>(null)
  const cartSummary = useRef<HTMLElement>(null)
  const summaryIcon = useRef<HTMLSpanElement>(null)
  const [animateProducts, setAnimateProducts] = useState(true)
  const [lastAdded, setLastAdded] = useState<string | null>(null)

  const [category, setCategory] = useState<Category>("Todos")
  const visibleProducts = category === "Todos" ? products : products.filter(p => p.category === category)
  const items = products.filter((p) => (cart[p.id] ?? 0) > 0)
  const count = items.reduce((sum, p) => sum + (cart[p.id] ?? 0), 0)
  const subtotal = items.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0)
  const freight = fulfillment === "delivery" ? 500 : 0
  const total = subtotal + freight
  const selectedStatus = statuses.find((s) => s.id === status)!
  const step = view === "intro" || view === "menu" ? 1 : view === "checkout" ? 2 : view === "panel" ? 3 : 4

  function changeQuantity(id: ProductId, delta: number) {
    setCart((prev) => ({ ...prev, [id]: Math.max(0, Math.min(9, (prev[id] ?? 0) + delta)) }))
  }

  function addProduct(id: ProductId, e: MouseEvent<HTMLButtonElement>) {
    if ((cart[id] ?? 0) >= 9) return
    changeQuantity(id, 1)
    setLastAdded(products.find(p => p.id === id)?.name ?? null)
    const visible = (element: HTMLElement | null) => {
      const bounds = element?.getBoundingClientRect()
      return !!bounds && bounds.top >= 0 && bounds.bottom <= window.innerHeight
    }
    // In the desktop layout, fly to the actual large cart. The compact cart
    // stays the destination on narrow screens and when the large one is scrolled away.
    const target = window.matchMedia("(min-width: 768px)").matches && visible(summaryIcon.current)
      ? summaryIcon.current : cartTarget.current
    const photo = e.currentTarget.querySelector("img")
    // The user can disable the short, intentional cart animation at any time.
    if (!target || !photo || !animateProducts) return
    const from = photo.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    if (!from.width || !to.width) return
    const flying = document.createElement("img")
    flying.src = photo.currentSrc || photo.src
    flying.alt = ""
    flying.setAttribute("aria-hidden", "true")
    flying.dataset.cartFlight = "true"
    const size = Math.max(78, from.width)
    const centerX = from.left + from.width / 2
    const centerY = from.top + from.height / 2
    Object.assign(flying.style, {
      position: "fixed", top: `${centerY - size / 2}px`, left: `${centerX - size / 2}px`,
      width: `${size}px`, height: `${size}px`, objectFit: "cover",
      zIndex: "2147483646", borderRadius: "16px", pointerEvents: "none",
      border: "2px solid #b7f000", background: "#151a1d",
      boxShadow: "0 8px 40px rgba(183, 240, 0, .7)", willChange: "transform, opacity",
    })
    document.body.appendChild(flying)
    const dx = to.left + to.width / 2 - centerX
    const dy = to.top + to.height / 2 - centerY
    try {
      const animation = flying.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1, offset: 0 },
        { transform: `translate(${dx * .18}px,${dy * .18 - 20}px) scale(1.12)`, opacity: 1, offset: .18 },
        { transform: `translate(${dx * .65}px,${dy * .65 - 44}px) scale(.92) rotate(-8deg)`, opacity: 1, offset: .65 },
        { transform: `translate(${dx}px,${dy}px) scale(.28) rotate(3deg)`, opacity: .7, offset: .94 },
        { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: 0, offset: 1 },
      ], { duration: 940, easing: "cubic-bezier(.3,.15,.45,.95)", fill: "forwards" })
      void animation.finished.then(() => {
        if (target.isConnected) target.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.13)" }, { transform: "scale(1)" }],
          { duration: 280, easing: "ease-out" }
        )
      }).catch(() => {}).finally(() => flying.remove())
    } catch {
      flying.remove()
    }
  }

  function start() {
    setCart({})
    setLastAdded(null)
    setCategory("Todos")
    setFulfillment("delivery")
    setStatus("novo")
    setView("menu")
    event("demo_start")
  }

  function submit() {
    if (count === 0) return
    setStatus("novo")
    setView("panel")
    event("demo_order_created")
  }

  function advance() {
    if (status === "pronto" && fulfillment === "retirada") {
      setView("done")
      event("demo_completed")
      return
    }
    if (selectedStatus.next) setStatus(selectedStatus.next)
    else {
      setView("done")
      event("demo_completed")
    }
  }

  const boardStatuses = fulfillment === "retirada" ? statuses.slice(0, 3) : statuses
  return (
    <section id="demo" aria-labelledby="demo-titulo" className="scroll-mt-20 border-t border-border/60">
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
            <Clock3 className="size-4" aria-hidden="true" /> Teste interativo • cerca de 1 minuto
          </span>
          <h2 id="demo-titulo" className="mt-5 text-balance text-3xl font-black tracking-tight sm:text-5xl">
            Do link ao painel. <span className="text-flash italic">Tudo num só lugar.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">
            Faça um pedido e veja ele chegar! Experimente como seu cliente compra e como sua loja recebe e organiza o pedido. Sem cadastro, sem cobrança, sem usar seu WhatsApp.
          </p>
        </div>
        <div data-hide-mobile-cta className="mx-auto mt-9 max-w-5xl overflow-hidden rounded-3xl border border-primary/20 bg-card shadow-2xl shadow-black/30">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/60 px-4 py-3 sm:px-6">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-primary"><span className="size-2 rounded-full bg-primary" /> MODO TESTE</span>
            {view !== "intro" && <button type="button" onClick={start} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"><RotateCcw className="size-3.5" /> Reiniciar</button>}
            <span className="text-xs text-muted-foreground">Simulação · Etapa {step} de 4</span>
          </div>
          <ol aria-label="Progresso" className="grid grid-cols-4 gap-1.5 px-4 pt-5 sm:px-6">
            {["Escolher", "Confirmar", "Operar", "Concluir"].map((label, i) => (
              <li key={label} aria-current={step === i + 1 ? "step" : undefined} className="min-w-0">
                <div className={`h-1.5 rounded-full ${i + 1 <= step ? "bg-primary" : "bg-border"}`} />
                <span className={`mt-2 block truncate text-center text-[10px] font-semibold sm:text-xs ${i + 1 === step ? "text-primary" : "text-muted-foreground"}`}>{label}</span>
              </li>
            ))}
          </ol>

          {view === "intro" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none grid items-center gap-6 px-5 py-7 sm:grid-cols-[1fr_1fr] sm:px-9 sm:py-10">
              <div className="relative mx-auto flex min-h-[235px] w-full max-w-sm items-end justify-center overflow-hidden rounded-2xl border border-border bg-background sm:min-h-[340px]">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,rgba(167,123,255,.24),transparent_70%)]" />
                <div className="relative z-10 mx-auto mb-[-1px] w-[76%] max-w-[280px] sm:w-[85%]">
                  <Image src="/brand/figures/chef-parceria-teste.webp" alt="Chef Parceria segura um celular e convida você a experimentar" width={720} height={720} sizes="(max-width: 640px) 220px, 280px" className="h-auto w-full object-contain" />
                </div>
                <div className="absolute right-3 top-3 z-20 max-w-[53%] rounded-2xl rounded-bl-sm border border-primary/30 bg-card px-3 py-2.5 text-foreground shadow-lg sm:right-4 sm:top-4 sm:px-4 sm:py-3">
                  <h3 className="text-base font-black leading-tight text-primary sm:text-xl">Agora é com você!</h3>
                  <span aria-hidden="true" className="absolute -bottom-2 left-2 size-3 rotate-45 border-b border-r border-primary/30 bg-card" />
                </div>
              </div>
              <div className="flex flex-col justify-center">
                <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">Você será o cliente da <strong className="text-foreground">Zap Lanches</strong>, nossa loja de exemplo. Monte o pedido e depois mude para a visão do lojista.</p>
                <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-border bg-background p-3">
                  <div className="flex items-center gap-2 text-sm font-bold"><Smartphone className="size-5 shrink-0 text-primary" /> Cliente</div>
                  <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="flex items-center gap-2 text-sm font-bold"><LayoutGrid className="size-5 shrink-0 text-primary" /> Loja</div>
                </div>
                <button type="button" onClick={start} className={`${primary} mt-6`}>Testar o ZapFlash agora <ArrowRight className="size-5" /></button>
                <p className="mt-3 text-center text-xs text-muted-foreground">Nenhum pedido real será criado.</p>
              </div>
            </div>
          )}

          {view === "menu" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none grid gap-5 px-4 py-6 sm:px-6 md:grid-cols-[1.25fr_0.75fr]">
              <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
                <div className="relative min-h-40 overflow-hidden sm:min-h-48">
                  <Image src="/images/landing/restaurant-feast.png" alt="" fill sizes="(max-width: 768px) 90vw, 600px" className="object-cover object-[center_72%]" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/25" />
                  <div className="relative flex min-h-40 items-start justify-between gap-3 p-4 sm:min-h-48 sm:p-6">
                    <div className="flex flex-col items-start gap-2">
                      <span className="flex size-12 items-center justify-center rounded-xl bg-black p-2 ring-1 ring-primary/40"><Image src="/brand/logo-mark.png" alt="" width={652} height={404} className="w-full object-contain" /></span>
                      <div>
                        <h3 className="text-xl font-black tracking-tight text-white sm:text-3xl">Zap Lanches</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-primary"><span className="size-2 rounded-full bg-primary" /> Aberta agora · loja de exemplo</p>
                      </div>
                      <span className="flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/20"><Truck className="size-3.5 text-primary" /> Entrega ou retirada</span>
                    </div>
                    <button ref={cartTarget} type="button" aria-label={`Ver carrinho, ${count} ${count === 1 ? "item" : "itens"}`} onClick={() => cartSummary.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" })} className="relative flex min-w-12 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-primary/60 bg-black/75 px-3 py-2 text-xs font-bold text-primary shadow-xl backdrop-blur">
                      <ShoppingBag className="size-5" /><span aria-live="polite">{count} {count === 1 ? "item" : "itens"}</span>
                    </button>
                  </div>
                </div>
                <div className="p-3 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-base font-extrabold">Nosso cardápio</p><button type="button" aria-pressed={animateProducts} onClick={() => setAnimateProducts(value => !value)} className="rounded-full border border-border px-2.5 py-1.5 text-xs font-bold text-muted-foreground hover:text-primary">Animação: {animateProducts ? "ligada" : "desligada"}</button></div>
                  <nav aria-label="Categorias do cardápio" className="mt-3 flex flex-wrap gap-2">
                    {categories.map(c => <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-extrabold transition-colors ${category === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}>{c}</button>)}
                  </nav>
                  <p className="mt-4 text-xs text-muted-foreground">Toque em um produto para adicionar ao carrinho.</p>
                  <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-3">
                    {visibleProducts.map(p => (
                      <div key={p.id} className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40">
                        <button type="button" aria-label={`Adicionar ${p.name}`} disabled={(cart[p.id] ?? 0) >= 9} onClick={e => addProduct(p.id, e)} className="group flex min-w-0 flex-1 flex-col text-left motion-safe:active:scale-[.98] disabled:cursor-default">
                          <span className="relative block aspect-[5/4] w-full overflow-hidden bg-background">
                            <Image src={p.image} alt="" fill sizes="(max-width: 768px) 44vw, (max-width: 1280px) 26vw, 180px" className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
                            <span className="absolute bottom-2 left-2 rounded-full bg-black/75 px-2 py-1 text-[10px] font-bold text-white">{p.category}</span>
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3">
                            <span className="block text-sm font-extrabold leading-snug">{p.name}</span>
                            <span className="mt-1 block text-xs leading-snug text-muted-foreground">{p.description}</span>
                            <span className="mt-auto flex items-center justify-between gap-1 pt-3"><span className="text-sm font-extrabold text-primary">{money(p.price)}</span><span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground group-disabled:opacity-40"><Plus className="size-5" /></span></span>
                          </span>
                        </button>
                        <div className="flex min-h-12 items-center justify-between gap-1 border-t border-border px-2.5 py-1.5 sm:px-3">
                          {(cart[p.id] ?? 0) > 0 ? <><span className="text-xs font-bold text-primary">{cart[p.id]} no carrinho</span><button type="button" aria-label={`Remover ${p.name}`} onClick={() => changeQuantity(p.id, -1)} className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border hover:border-primary/40"><Minus className="size-4" /></button></> : <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-primary/80" /> Disponível</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <aside ref={cartSummary} className="flex flex-col justify-between rounded-2xl border border-primary/20 bg-background p-4 sm:p-5 md:sticky md:top-24 md:self-start">
                <div><div className="flex items-center gap-2 font-bold"><span ref={summaryIcon} className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><ShoppingBag className="size-5" /></span> Seu carrinho</div>
                  {lastAdded && count > 0 && <p aria-live="polite" className="mt-3 flex items-center gap-1.5 text-xs font-bold text-primary"><CheckCircle2 className="size-4 shrink-0" /> {lastAdded} adicionado</p>}
                  {count === 0 ? <p className="mt-4 text-sm text-muted-foreground">Adicione um item para continuar.</p> : <ul className="mt-4 space-y-3 text-sm">{items.map(p => <li key={p.id} className="flex justify-between gap-2"><span>{cart[p.id]}× {p.name}</span><span className="shrink-0 font-bold">{money(p.price * (cart[p.id] ?? 0))}</span></li>)}</ul>}
                </div>
                <div className="mt-6"><div className="flex justify-between border-t border-border pt-4 font-bold"><span>Subtotal</span><span aria-live="polite">{money(subtotal)}</span></div><button type="button" disabled={!count} onClick={() => setView("checkout")} className={`${primary} mt-4`}>Revisar pedido ({count}) <ArrowRight className="size-4" /></button></div>
              </aside>
            </div>
          )}

          {view === "checkout" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none mx-auto max-w-xl px-4 py-6 sm:px-6">
              <button type="button" onClick={() => setView("menu")} className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-primary"><ChevronLeft className="size-4" /> Voltar ao cardápio</button>
              <div className="rounded-2xl border border-border bg-background p-4 sm:p-6">
                <h3 className="text-lg font-extrabold">Confirme seu pedido fictício</h3>
                <p className="mt-1 text-sm text-muted-foreground">Você não precisa informar dados pessoais.</p>
                <fieldset className="mt-5"><legend className="text-sm font-bold">Como deseja receber?</legend><div className="mt-2 grid grid-cols-2 gap-2">{(["delivery", "retirada"] as const).map(mode => <label key={mode} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-bold ${mode === fulfillment ? "border-primary bg-primary/10 text-primary" : "border-border"}`}><input className="accent-primary" type="radio" name="demo-fulfillment" value={mode} checked={fulfillment === mode} onChange={() => setFulfillment(mode)} />{mode === "delivery" ? "Entrega" : "Retirada"}</label>)}</div></fieldset>
                <div className="mt-5 space-y-2 rounded-xl bg-card p-4 text-sm"><p className="font-bold">Cliente: Cliente de teste</p><p className="text-muted-foreground">{fulfillment === "delivery" ? "Endereço: Rua Exemplo, 100 (fictício)" : "Retirada no balcão"}</p><p className="flex items-center gap-2"><CreditCard className="size-4 text-primary" /> Pagamento simulado na {fulfillment === "delivery" ? "entrega" : "retirada"}</p></div>
                <div className="mt-5 space-y-2 text-sm">{items.map(p => <div key={p.id} className="flex justify-between gap-2"><span>{cart[p.id]}× {p.name}</span><span>{money(p.price * (cart[p.id] ?? 0))}</span></div>)}<div className="flex justify-between"><span>Entrega</span><span>{money(freight)}</span></div><div className="flex justify-between border-t border-border pt-3 text-base font-extrabold"><span>Total fictício</span><span aria-live="polite">{money(total)}</span></div></div>
                <button type="button" onClick={submit} className={`${primary} mt-5`}>Simular envio do pedido <ArrowRight className="size-5" /></button>
                <p className="mt-3 text-center text-xs text-muted-foreground">Nenhuma cobrança ou mensagem real será enviada.</p>
              </div>
            </div>
          )}

          {view === "panel" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none px-4 py-6 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary"><LayoutGrid className="size-5" /></span><div><h3 className="font-extrabold">Monitor de Expedição</h3><p className="text-xs text-muted-foreground">Agora você é o lojista.</p></div></div><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">Pedido recebido · simulação</span></div>
              <div aria-live="polite" className="mt-5 rounded-xl border border-primary/20 bg-background p-3 text-sm"><span className="font-bold text-primary">#TESTE-001</span> está em <strong>{selectedStatus.label}</strong>. {status === "novo" ? "Clique em aceitar para começar." : "Avance para a próxima etapa."}</div>
              <div className={`mt-4 grid gap-3 ${fulfillment === "delivery" ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
                {boardStatuses.map(s => (
                  <div key={s.id} className={`min-w-0 rounded-xl border p-3 ${status === s.id ? "border-primary/35 bg-background" : "hidden border-border bg-background/40 sm:block"}`}>
                    <div className="flex items-center justify-between gap-1"><div className="flex items-center gap-1.5"><span className={`size-2 shrink-0 rounded-full ${s.color}`} /><p className="text-xs font-bold">{s.id === "pronto" && fulfillment === "retirada" ? "Prontos para retirada" : s.label}</p></div><span className="rounded bg-card px-1.5 py-0.5 text-xs font-bold">{status === s.id ? 1 : 0}</span></div>
                    {status === s.id ? (
                      <div key={s.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none mt-3 space-y-3 rounded-xl border border-border bg-card p-3">
                        <div><p className="text-xs font-bold text-primary">#TESTE-001</p><p className="mt-1 text-sm font-extrabold">Cliente de teste</p><p className="text-xs text-muted-foreground">{fulfillment === "delivery" ? "Entrega · Rua Exemplo" : "Retirada no balcão"}</p></div>
                        <ul className="space-y-1 text-xs">{items.map(p => <li key={p.id}>{cart[p.id]}× {p.name}</li>)}</ul>
                        <p className="border-t border-border pt-2 text-sm font-bold">{money(total)}</p>
                        <button type="button" onClick={advance} className="flex min-h-11 w-full items-center justify-center gap-1 rounded-lg bg-primary px-2 py-2 text-xs font-extrabold text-primary-foreground">{status === "pronto" && fulfillment === "retirada" ? "Confirmar retirada" : s.action}<ArrowRight className="size-3.5 shrink-0" /></button>
                      </div>
                    ) : <p className="mt-4 text-center text-xs text-muted-foreground">Sem pedidos</p>}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-border bg-background p-4"><Truck className="mt-0.5 size-5 shrink-0 text-primary" /><p className="text-sm text-muted-foreground"><strong className="text-foreground">Tudo organizado.</strong> Itens, total, modalidade e pagamento chegam juntos. Você acompanha o pedido sem reescrever mensagens.</p></div>
            </div>
          )}

          {view === "done" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none mx-auto max-w-xl px-5 py-12 text-center sm:px-8" aria-live="polite">
              <span className="animate-in zoom-in duration-500 motion-reduce:animate-none mx-auto flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary"><CheckCircle2 className="size-10" /></span>
              <h3 className="mt-5 text-3xl font-black tracking-tight">Pedido concluído!</h3>
              <p className="mt-3 text-muted-foreground">Você acabou de simular uma venda de {money(total)} do cardápio até a expedição. Imagine fazendo isso com os pedidos da sua loja.</p>
              <div className="mt-6 grid grid-cols-2 gap-2"><div className="rounded-xl border border-border bg-background p-3 text-sm"><Check className="mx-auto mb-1 size-5 text-primary" /> Pedido organizado</div><div className="rounded-xl border border-border bg-background p-3 text-sm"><Check className="mx-auto mb-1 size-5 text-primary" /> Sem digitar o pedido</div></div>
              <a href={landingLinks.partnership} data-track="cta_click" data-position="interactive_demo_complete" data-plan="parceria" className={`${primary} mt-6`}>Criar meu cardápio · 30 dias grátis <ArrowRight className="size-5" /></a>
              <button type="button" onClick={start} className={`${secondary} mt-3`}><RotateCcw className="size-4" /> Fazer outro teste</button>
              <p className="mt-4 text-xs text-muted-foreground">A demonstração não criou pedidos, cobranças nem registros de clientes.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
