"use client"

import Image from "next/image"
import { useState } from "react"
import { ArrowRight, Check, CheckCircle2, ChevronLeft, Clock3, CreditCard, LayoutGrid, Minus, Plus, RotateCcw, ShoppingBag, Smartphone, Store, Truck } from "lucide-react"
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics"
import { landingLinks } from "@/lib/landing-content"

const products = [
  { id: "burger", name: "Smash da casa", description: "Pão, carne, queijo e molho especial", price: 2490, image: "/images/landing/burger-clean.png" },
  { id: "pizza", name: "Pizza de calabresa", description: "Individual, massa artesanal e queijo", price: 2990, image: "/images/landing/pizza-cutout.webp" },
  { id: "acai", name: "Açaí 500 ml", description: "Açaí cremoso com granola", price: 1890, image: "/images/landing/seg-acai.png" },
] as const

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

  function start() {
    setCart({})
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
            <span className="inline-flex items-center gap-2 text-xs font-bold text-primary"><span className="size-2 rounded-full bg-primary" /> MODO DEMONSTRAÇÃO</span>
            {view !== "intro" && <button type="button" onClick={start} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"><RotateCcw className="size-3.5" /> Reiniciar</button>}
            <span className="text-xs text-muted-foreground">Dados fictícios · Etapa {step} de 4</span>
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
            <div className="grid gap-6 px-5 py-9 sm:grid-cols-2 sm:px-9 sm:py-12">
              <div className="flex flex-col justify-center">
                <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Agora é com você.</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">Você será o cliente de uma hamburgueria fictícia. Monte o pedido e depois mude para a visão do lojista.</p>
                <button type="button" onClick={start} className={`${primary} mt-6 max-w-md`}>Testar o ZapFlash agora <ArrowRight className="size-5" /></button>
                <p className="mt-3 text-xs text-muted-foreground">Nenhum pedido real será criado.</p>
              </div>
              <div className="relative grid grid-cols-2 gap-3 rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="rounded-xl border border-border bg-card p-3"><Smartphone className="size-6 text-primary" /><p className="mt-3 text-sm font-bold">Cliente</p><div className="mt-3 h-16 rounded-lg bg-background p-2"><div className="h-2 w-2/3 rounded bg-primary/50" /><div className="mt-2 h-2 w-1/2 rounded bg-border" /><div className="mt-3 h-3 rounded-full bg-primary/25" /></div><p className="mt-2 text-xs text-muted-foreground">Cardápio e carrinho</p></div>
                <div className="rounded-xl border border-primary/30 bg-card p-3"><LayoutGrid className="size-6 text-primary" /><p className="mt-3 text-sm font-bold">Loja</p><div className="mt-3 space-y-2 rounded-lg bg-background p-2"><div className="rounded border border-primary/30 px-1.5 py-1.5 text-[10px] font-bold text-primary">Novo pedido</div><div className="h-2 w-3/4 rounded bg-border" /><div className="h-2 w-1/2 rounded bg-border" /></div><p className="mt-2 text-xs text-muted-foreground">Painel de expedição</p></div>
              </div>
            </div>
          )}

          {view === "menu" && (
            <div className="grid gap-5 px-4 py-6 sm:px-6 md:grid-cols-[1.25fr_0.75fr]">
              <div className="rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary"><Store className="size-5"/></span><div><h3 className="font-extrabold">Lanchonete Demo</h3><p className="text-xs text-primary">Aberta · cardápio fictício</p></div></div>
                <p className="mt-5 text-sm font-bold">Escolha o que deseja pedir</p>
                <div className="mt-3 space-y-2">
                  {products.map(p => (
                    <div key={p.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5">
                      <Image src={p.image} alt="" width={64} height={64} sizes="64px" className="size-14 shrink-0 rounded-lg object-cover sm:size-16" />
                      <div className="min-w-0 flex-1"><p className="text-sm font-extrabold">{p.name}</p><p className="mt-0.5 text-xs text-muted-foreground">{p.description}</p><p className="mt-1 text-sm font-bold text-primary">{money(p.price)}</p></div>
                      <div className="flex shrink-0 items-center gap-1">
                        {(cart[p.id] ?? 0) > 0 && <><button type="button" aria-label={`Remover ${p.name}`} onClick={() => changeQuantity(p.id, -1)} className="flex size-8 items-center justify-center rounded-full border border-border"><Minus className="size-4" /></button><span className="w-4 text-center text-sm font-bold">{cart[p.id]}</span></>}
                        <button type="button" aria-label={`Adicionar ${p.name}`} disabled={(cart[p.id] ?? 0) >= 9} onClick={() => changeQuantity(p.id, 1)} className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><Plus className="size-5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <aside className="flex flex-col justify-between rounded-2xl border border-primary/20 bg-background p-4 sm:p-5">
                <div><div className="flex items-center gap-2 font-bold"><ShoppingBag className="size-5 text-primary" /> Seu carrinho</div>
                  {count === 0 ? <p className="mt-4 text-sm text-muted-foreground">Adicione um item para continuar.</p> : <ul className="mt-4 space-y-3 text-sm">{items.map(p => <li key={p.id} className="flex justify-between gap-2"><span>{cart[p.id]}× {p.name}</span><span className="shrink-0 font-bold">{money(p.price * (cart[p.id] ?? 0))}</span></li>)}</ul>}
                </div>
                <div className="mt-6"><div className="flex justify-between border-t border-border pt-4 font-bold"><span>Subtotal</span><span aria-live="polite">{money(subtotal)}</span></div><button type="button" disabled={!count} onClick={() => setView("checkout")} className={`${primary} mt-4`}>Revisar pedido ({count}) <ArrowRight className="size-4" /></button></div>
              </aside>
            </div>
          )}

          {view === "checkout" && (
            <div className="mx-auto max-w-xl px-4 py-6 sm:px-6">
              <button type="button" onClick={() => setView("menu")} className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-primary"><ChevronLeft className="size-4" /> Voltar ao cardápio</button>
              <div className="rounded-2xl border border-border bg-background p-4 sm:p-6">
                <h3 className="text-lg font-extrabold">Confirme seu pedido fictício</h3>
                <p className="mt-1 text-sm text-muted-foreground">Você não precisa informar dados pessoais.</p>
                <fieldset className="mt-5"><legend className="text-sm font-bold">Como deseja receber?</legend><div className="mt-2 grid grid-cols-2 gap-2">{(["delivery", "retirada"] as const).map(mode => <label key={mode} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-bold ${mode === fulfillment ? "border-primary bg-primary/10 text-primary" : "border-border"}`}><input className="accent-primary" type="radio" name="demo-fulfillment" value={mode} checked={fulfillment === mode} onChange={() => setFulfillment(mode)} />{mode === "delivery" ? "Entrega" : "Retirada"}</label>)}</div></fieldset>
                <div className="mt-5 space-y-2 rounded-xl bg-card p-4 text-sm"><p className="font-bold">Cliente: Cliente Demo</p><p className="text-muted-foreground">{fulfillment === "delivery" ? "Endereço: Rua Exemplo, 100 (fictício)" : "Retirada no balcão"}</p><p className="flex items-center gap-2"><CreditCard className="size-4 text-primary" /> Pagamento simulado na {fulfillment === "delivery" ? "entrega" : "retirada"}</p></div>
                <div className="mt-5 space-y-2 text-sm">{items.map(p => <div key={p.id} className="flex justify-between gap-2"><span>{cart[p.id]}× {p.name}</span><span>{money(p.price * (cart[p.id] ?? 0))}</span></div>)}<div className="flex justify-between"><span>Entrega</span><span>{money(freight)}</span></div><div className="flex justify-between border-t border-border pt-3 text-base font-extrabold"><span>Total fictício</span><span aria-live="polite">{money(total)}</span></div></div>
                <button type="button" onClick={submit} className={`${primary} mt-5`}>Simular envio do pedido <ArrowRight className="size-5" /></button>
                <p className="mt-3 text-center text-xs text-muted-foreground">Nenhuma cobrança ou mensagem real será enviada.</p>
              </div>
            </div>
          )}

          {view === "panel" && (
            <div className="px-4 py-6 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary"><LayoutGrid className="size-5" /></span><div><h3 className="font-extrabold">Monitor de Expedição</h3><p className="text-xs text-muted-foreground">Agora você é o lojista.</p></div></div><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">Pedido recebido · simulação</span></div>
              <div aria-live="polite" className="mt-5 rounded-xl border border-primary/20 bg-background p-3 text-sm"><span className="font-bold text-primary">#DEMO-001</span> está em <strong>{selectedStatus.label}</strong>. {status === "novo" ? "Clique em aceitar para começar." : "Avance para a próxima etapa."}</div>
              <div className={`mt-4 grid gap-3 ${fulfillment === "delivery" ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
                {boardStatuses.map(s => (
                  <div key={s.id} className={`min-w-0 rounded-xl border p-3 ${status === s.id ? "border-primary/35 bg-background" : "hidden border-border bg-background/40 sm:block"}`}>
                    <div className="flex items-center justify-between gap-1"><div className="flex items-center gap-1.5"><span className={`size-2 shrink-0 rounded-full ${s.color}`} /><p className="text-xs font-bold">{s.id === "pronto" && fulfillment === "retirada" ? "Prontos para retirada" : s.label}</p></div><span className="rounded bg-card px-1.5 py-0.5 text-xs font-bold">{status === s.id ? 1 : 0}</span></div>
                    {status === s.id ? (
                      <div className="mt-3 space-y-3 rounded-xl border border-border bg-card p-3">
                        <div><p className="text-xs font-bold text-primary">#DEMO-001</p><p className="mt-1 text-sm font-extrabold">Cliente Demo</p><p className="text-xs text-muted-foreground">{fulfillment === "delivery" ? "Entrega · Rua Exemplo" : "Retirada no balcão"}</p></div>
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
            <div className="mx-auto max-w-xl px-5 py-12 text-center sm:px-8" aria-live="polite">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary"><CheckCircle2 className="size-10" /></span>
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
