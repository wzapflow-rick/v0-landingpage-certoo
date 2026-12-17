import { ArrowRight, Plus } from "lucide-react"
import { landingLinks, partnershipTrial } from "@/lib/landing-content"

const items = [
  {
    question: "Preciso cadastrar cartão de crédito para testar?",
    answer: `Não. ${partnershipTrial}, o que vier primeiro, sem informar cartão.`,
  },
  {
    question: "O que acontece quando o teste ou a cota do Parceria acaba?",
    answer:
      "Aos 40 pedidos confirmados, o painel avisa. Você pode pagar R$ 29,90 para adiantar a renovação sem perder o saldo: o próximo ciclo começa ao atingir 50 pedidos confirmados ou 30 dias. Sem renovação, só os novos pedidos ficam pausados; o histórico permanece no painel.",
  },
  {
    question: "E se minha loja precisar de mais pedidos?",
    answer: "O Start inclui até 200 pedidos confirmados a cada ciclo de 30 dias por R$ 79,90. No Pro, não há limite de pedidos.",
  },
  {
    question: "A ZapFlash cobra comissão sobre minhas vendas?",
    answer: "Não. Você paga pelo plano. Nenhuma porcentagem sobre os pedidos.",
  },
  {
    question: "Preciso instalar algum aplicativo?",
    answer: "Não. O cardápio abre pelo link ou QR Code, direto no navegador do celular do cliente.",
  },
]

export function Faq() {
  return (
    <section id="duvidas" aria-labelledby="duvidas-titulo" className="scroll-mt-16 border-t border-border/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 id="duvidas-titulo" className="max-w-md text-balance text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl">
            Dúvidas antes <span className="text-flash italic">de começar.</span>
          </h2>
          <a
            href={landingLinks.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            data-track="whatsapp_click"
            data-position="faq"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            Outra dúvida? Fale no WhatsApp
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-col">
          {items.map((item) => (
            <details key={item.question} className="group border-b border-border/80">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-5 pr-8 leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
