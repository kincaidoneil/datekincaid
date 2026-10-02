import { usePostHog } from "@posthog/react"
import { XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { Prose } from "@/components/Prose"
import BountyRules from "@/copy/bounty-rules.mdx"
import { useShareReferralLink } from "@/hooks"
import { useOpenTallyForm } from "@/tally"

/**
 * Not a native `<dialog>`: `showModal()` puts it in the top layer, above the
 * Tally popup that the Nominate button opens from inside it.
 */
export function BountyModal({ onClosed }: { onClosed: () => void }) {
  const [open, setOpen] = useState(true)
  const panelRef = useRef<HTMLDivElement>(null)
  const posthog = usePostHog()
  const openTallyForm = useOpenTallyForm()
  const share = useShareReferralLink()

  useEffect(() => {
    posthog.capture("bounty_viewed")
  }, [posthog])

  useEffect(() => {
    panelRef.current?.focus()

    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = "hidden"

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.documentElement.style.overflow = overflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  return (
    <AnimatePresence onExitComplete={onClosed}>
      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bounty-title"
            tabIndex={-1}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            // Hedvig's "ff" ligature renders as a gap, as in `Prose`
            style={{ fontVariantLigatures: "no-common-ligatures" }}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-amber-50 px-6 pt-10 pb-12 shadow-2xl outline-none sm:rounded-3xl">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 grid size-10 cursor-pointer place-content-center rounded-full text-slate-500 transition hover:bg-amber-100 hover:text-slate-800">
              <XIcon />
            </button>

            <div className="rounded-2xl border-4 border-double border-amber-700/40 px-5 py-8 text-center">
              <p className="font-sans text-xs font-black tracking-[0.2em] text-amber-800/70 uppercase">
                Est. 2026 · Brooklyn, NY
              </p>

              <h2
                id="bounty-title"
                className="mt-4 font-leap text-[1.75rem] leading-tight tracking-wider text-slate-900 uppercase sm:text-[2rem]">
                The Official datekincaid
                <wbr />
                .com Referral Program
              </h2>

              <motion.div
                initial={{ scale: 2.2, rotate: -30, opacity: 0 }}
                animate={{ scale: 1, rotate: -8, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 14,
                  delay: 0.35,
                }}
                className="mx-auto mt-6 grid size-32 place-content-center rounded-full border-4 border-dashed border-red-600 text-red-600">
                <span className="font-sans text-xs font-black tracking-widest uppercase">
                  Bounty
                </span>
                <span className="font-leap text-4xl leading-none">$500</span>
              </motion.div>

              <p className="mt-6 font-serif text-lg leading-relaxed text-slate-800">
                Know someone I’d hit it off with? Nominate them. If we date for
                six months, you get $500. This is a real, legally binding offer.
              </p>

              <div className="mt-8 flex flex-col gap-3 font-sans">
                <button
                  type="button"
                  onClick={() => openTallyForm("nomination")}
                  className="cursor-pointer rounded-full bg-linear-to-b from-pink-400 to-red-600 px-6 py-4 text-lg font-black tracking-wide text-white uppercase shadow-lg transition active:scale-95">
                  Nominate a friend
                </button>
                <button
                  type="button"
                  onClick={() => void share()}
                  className="cursor-pointer rounded-full px-6 py-3 font-bold text-orange-700 transition hover:bg-amber-100 active:scale-95">
                  Or just share the site
                </button>
              </div>
            </div>

            <Prose
              Component="section"
              className="prose-sm mt-10 prose-h3:font-sans prose-h3:text-sm prose-h3:font-black prose-h3:tracking-[0.2em] prose-h3:uppercase prose-p:text-sm prose-li:text-sm">
              <BountyRules />
            </Prose>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
