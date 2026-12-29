"use client"

import { useRef, useState } from "react"
import { Play, X } from "lucide-react"

const videos = [
  {
    title: "Quem usa, recomenda",
    label: "Depoimento de cliente",
    duration: "0:30",
    src: "/videos/zapflash/depoimento.mp4",
    poster: "/videos/zapflash/depoimento.jpg",
  },
  {
    title: "3 motivos para usar o ZapFlash",
    label: "Conheça o ZapFlash",
    duration: "1:08",
    src: "/videos/zapflash/3-motivos.mp4",
    poster: "/videos/zapflash/3-motivos.jpg",
  },
] as const

type ShowcaseVideo = (typeof videos)[number]

export function VideoShowcase() {
  const dialog = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLVideoElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const [selected, setSelected] = useState<ShowcaseVideo | null>(null)

  function openVideo(video: ShowcaseVideo, button: HTMLButtonElement) {
    const modal = dialog.current
    const element = player.current
    if (!modal || !element) return
    trigger.current = button
    setSelected(video)
    element.poster = video.poster
    element.src = video.src
    modal.showModal()
    // Direct result of a deliberate click: no playback or media loading on page entry.
    void element.play().catch(() => { /* Native controls remain available. */ })
  }

  function stopVideo() {
    const element = player.current
    if (element) {
      element.pause()
      element.removeAttribute("src")
      element.removeAttribute("poster")
      element.load()
    }
    setSelected(null)
    trigger.current?.focus({ preventScroll: true })
  }

  return (
    <section id="videos" aria-labelledby="videos-heading" className="scroll-mt-20 border-t border-border/60 px-5 py-12 sm:py-16">
      <div className="mx-auto max-w-[44rem]">
        <div className="mb-7 text-center">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">ZapFlash na prática</p>
          <h2 id="videos-heading" className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">Veja o ZapFlash em ação.</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">Conheça o sistema e ouça quem já usa no dia a dia.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {videos.map((video) => (
            <article key={video.src} className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card sm:rounded-3xl">
              <button
                type="button"
                aria-label={`Reproduzir: ${video.title}`}
                aria-haspopup="dialog"
                onClick={(event) => openVideo(video, event.currentTarget)}
                className="group relative block aspect-[9/16] w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
              >
                {/* The original footage is not requested until the visitor chooses to play. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={video.poster} alt="" width={360} height={640} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transition-none" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-black/0" />
                <span aria-hidden="true" className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_0_7px_rgba(0,0,0,.32)] transition-transform group-hover:scale-110 sm:size-16 motion-reduce:transition-none">
                  <Play fill="currentColor" className="ml-0.5 size-5 sm:size-7" />
                </span>
                <span aria-hidden="true" className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white sm:bottom-3 sm:right-3">{video.duration}</span>
              </button>
              <div className="p-3 sm:p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-primary sm:text-xs">{video.label}</p>
                <h3 className="mt-1 text-pretty text-sm font-bold leading-tight sm:text-lg">{video.title}</h3>
              </div>
            </article>
          ))}
        </div>
      </div>

      <dialog ref={dialog} onClose={stopVideo} aria-labelledby="video-player-title" className="fixed inset-0 m-auto w-[calc(100%-1.5rem)] max-w-[28rem] overflow-hidden rounded-2xl border border-border bg-card p-3 text-foreground shadow-2xl backdrop:bg-black/85 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 id="video-player-title" className="text-sm font-bold sm:text-base">{selected?.title ?? "Reproduzir vídeo"}</h3>
          <button type="button" aria-label="Fechar vídeo" onClick={() => dialog.current?.close()} autoFocus className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background hover:border-primary focus-visible:outline-2 focus-visible:outline-primary">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <video ref={player} aria-label={selected?.title ?? "Vídeo ZapFlash"} controls playsInline preload="none" className="mx-auto block max-h-[calc(100dvh-8rem)] w-full rounded-lg bg-black object-contain" />
      </dialog>
    </section>
  )
}
