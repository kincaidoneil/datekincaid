import { usePostHog } from "@posthog/react"
import { LinkIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useDragControls } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { Prose } from "@/components/Prose"
import BountyRules from "@/copy/bounty-rules.mdx"
import { useShareReferralLink } from "@/hooks"
import { isTallyPopupOpen, useOpenTallyForm } from "@/tally"

/** How far, or how fast, a downward swipe has to go to close the sheet. */
const DISMISS_OFFSET_PX = 120
const DISMISS_VELOCITY = 500

/**
 * Not a native `<dialog>`: `showModal()` puts it in the top layer, above the
 * Tally popup that the Nominate button opens from inside it. So this handles
 * the modal behavior itself: the profile behind it goes `inert`, and focus
 * returns to whatever opened it.
 */
export function BountyModal({ onClosed }: { onClosed: () => void }) {
  const [open, setOpen] = useState(true)
  const panelRef = useRef<HTMLDivElement>(null)
  const posthog = usePostHog()
  const openTallyForm = useOpenTallyForm()
  const share = useShareReferralLink()
  const dragControls = useDragControls()

  // `y: "100%"` is the panel's own height, which only clears the screen when
  // the panel sits on the bottom edge. Wider screens center it, so it fades.
  const [hidden] = useState(() =>
    window.matchMedia("(min-width: 40rem)").matches
      ? { opacity: 0, y: 24, scale: 0.96 }
      : { opacity: 1, y: "100%", scale: 1 },
  )

  useEffect(() => {
    posthog.capture("bounty_viewed")
  }, [posthog])

  useEffect(() => {
    const opener = document.activeElement
    const profile = document.querySelector("main")
    profile?.setAttribute("inert", "")
    panelRef.current?.focus()

    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = "hidden"

    const onKeyDown = (event: KeyboardEvent) => {
      // Escape there should close the Tally form, not this sheet underneath it
      if (event.key === "Escape" && !isTallyPopupOpen()) setOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      profile?.removeAttribute("inert")
      document.documentElement.style.overflow = overflow
      window.removeEventListener("keydown", onKeyDown)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  return (
    <AnimatePresence onExitComplete={onClosed}>
      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 touch-none bg-slate-950/50 backdrop-blur-sm"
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
            initial={hidden}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={hidden}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            // Swipes start only from the handle, so scrolling the rules never drags the sheet
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 1 }}
            onDragEnd={(_, { offset, velocity }) => {
              if (
                offset.y > DISMISS_OFFSET_PX ||
                velocity.y > DISMISS_VELOCITY
              ) {
                setOpen(false)
              }
            }}
            // Hedvig's "ff" ligature renders as a gap, as in `Prose`
            style={{ fontVariantLigatures: "no-common-ligatures" }}
            className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-amber-50 shadow-2xl outline-none sm:rounded-3xl">
            {/* Stays put while the rules scroll, so closing is always in reach */}
            <div className="relative h-14 shrink-0">
              <div
                aria-hidden
                onPointerDown={(event) => dragControls.start(event)}
                className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing sm:hidden">
                <span className="mx-auto mt-3 block h-1.5 w-12 rounded-full bg-amber-900/20" />
              </div>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="absolute top-2 right-3 grid size-10 cursor-pointer place-content-center rounded-full text-slate-500 transition hover:bg-amber-100 hover:text-slate-800">
                <XIcon />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain px-3 pb-10 sm:px-6">
              <div className="rounded-2xl border-4 border-double border-amber-700/40 px-4 pt-10 pb-6 text-center sm:px-8">
                <h2
                  id="bounty-title"
                  className="font-serif text-xl leading-snug text-amber-900/80">
                  The official{" "}
                  {/* Sized to the viewport so the domain never wraps, with a rem floor that follows the visitor's text size */}
                  <span className="my-2 block font-leap text-[clamp(1.25rem,6.4vw,2rem)] leading-none text-slate-900">
                    {/* Leap is all caps, so the Date button's gradient is what splits the two words */}
                    <span className="mr-[0.12em] bg-linear-to-b from-pink-400 to-red-600 bg-clip-text text-transparent">
                      date
                    </span>
                    kincaid.com
                  </span>{" "}
                  referral program
                </h2>

                <div
                  aria-hidden
                  className="my-6 flex items-center gap-3 text-amber-700/50">
                  <span className="h-px flex-1 bg-current" />✦
                  <span className="h-px flex-1 bg-current" />
                </div>

                <p className="font-serif text-2xl leading-snug text-balance text-slate-900">
                  If you refer a friend and we date for six months, I’ll pay you
                  $500.
                </p>
                <p className="mt-3 font-serif text-lg text-slate-600">
                  This is a real, legally binding offer.
                </p>
                <p className="mt-1 font-serif text-sm text-slate-500">
                  Official Rules apply.
                </p>

                <div className="mt-8 flex flex-col gap-3 font-sans">
                  <button
                    type="button"
                    onClick={() => openTallyForm("nomination")}
                    className="cursor-pointer rounded-full bg-linear-to-b from-pink-400 to-red-600 px-4 py-4 font-leap text-[1.3rem] leading-none tracking-wide text-white uppercase shadow-lg transition active:scale-95">
                    Nominate a friend
                  </button>
                  <button
                    type="button"
                    onClick={() => void share()}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-amber-800/20 bg-white/60 px-4 py-3 font-serif text-base text-slate-700 transition hover:bg-white active:scale-95">
                    <LinkIcon aria-hidden className="size-4 text-slate-500" />
                    Or just copy and share the link
                  </button>
                </div>
              </div>

              <Prose
                Component="section"
                className="prose-sm mt-10 px-3 sm:px-0 prose-h3:text-2xl prose-p:text-sm prose-li:text-sm">
                <BountyRules />
              </Prose>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
