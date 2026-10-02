import { usePostHog } from "@posthog/react"
import { useLocation, useNavigate } from "@tanstack/react-router"
import { cva, type VariantProps } from "class-variance-authority"
import { useAtomValue } from "jotai"
import { HeartIcon, MessageCircleHeartIcon } from "lucide-react"
import {
  AnimatePresence,
  motion,
  stagger,
  useScroll,
  useTransform,
  useVelocity,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
  type Variants,
} from "motion/react"
import { useEffect, useState } from "react"
import { twMerge } from "tailwind-merge"

import { useDebounce, useFontsReady, useQueryParams } from "@/hooks"
import { useOpenTallyForm } from "@/tally"
import { typingAnimationsCompleteAtom } from "@/utils"

const childVariants = {
  hidden: {
    transform: `translateY(200%)`,
  },
  visible: {
    transform: `translateY(0%)`,
  },
}

export function ActionBanner() {
  const fontsReady = useFontsReady()

  const typingAnimationsComplete = useAtomValue(typingAnimationsCompleteAtom)
  const readyAfterTypingAnimation = useDebounce(typingAnimationsComplete, 400)

  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)

  const [hasScrolled, setHasScrolled] = useState(false)
  useMotionValueEvent(scrollY, "change", (latest) => {
    if (!hasScrolled && latest >= 400) {
      setHasScrolled(true)
    }
  })

  const shouldAnimate = fontsReady && (hasScrolled || readyAfterTypingAnimation)

  // Transform velocity to Y displacement (inverted for counterweight effect)
  const scrollBounce = useTransform(
    scrollVelocity,
    [-1000, 0, 1000],
    [12, 0, -12],
  )

  // Staggered spring physics for each button (different response times)
  const y1 = useSpring(scrollBounce, {
    stiffness: 180,
    damping: 12,
    mass: 0.8,
  })

  const y2 = useSpring(scrollBounce, {
    stiffness: 120,
    damping: 8,
    mass: 1.2,
  })

  const { phone } = useQueryParams()

  // One clock drives both buttons, so they take turns instead of competing.
  // It pauses behind the bounty sheet and never runs with reduced motion.
  const sheetOpen = useLocation({ select: (l) => l.pathname === "/bounty" })
  const reducedMotion = useReducedMotion() ?? false
  const cycling = shouldAnimate && !sheetOpen && !reducedMotion
  const flips = useFlipCount(cycling)

  return (
    <motion.div
      initial="hidden"
      animate={shouldAnimate ? "visible" : "hidden"}
      transition={{
        type: "spring",
        delayChildren: stagger(0.2),
        visualDuration: 1,
      }}
      // Required so buttons are not visible under the translucent iOS bottom navbar until they animate in
      variants={{
        visible: {
          opacity: 1,
        },
        hidden: { opacity: 0 },
      }}
      /**
       * Safari on iOS 26 is incredibly buggy with fixed/sticky position elements and
       * there's almost zero documentation on its behavior.
       *
       * Depending upon the positioning of fixed elements and their translucency,
       * Safari automatically changes whether the bottom navbar is translucent
       * or opaque (cropping the viewport).
       *
       * Any tweaks here *require* manual testing.
       */
      className="sticky inset-x-0 bottom-7 z-30 w-full">
      <div className="relative z-30 flex flex-row items-end justify-center gap-6">
        <motion.div variants={childVariants}>
          <motion.div style={{ y: y1 }}>
            <DateButton replay={Math.floor(flips / 2)} />
          </motion.div>
        </motion.div>

        <motion.div variants={childVariants}>
          <motion.div style={{ y: y2 }}>
            {phone ? (
              <TextMeButton phone={phone} />
            ) : (
              <BountyButton
                showBounty={flips % 2 === 1}
                shining={cycling && flips < MAX_FLIPS}
              />
            )}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}

const button = cva(
  [
    "relative grid h-14 w-36 cursor-pointer place-content-center overflow-clip rounded-full px-2 py-3 shadow-xl transition",
  ],
  {
    variants: {
      variant: {
        date: "font-leap bg-linear-to-b from-pink-400 to-red-600 text-[1.6rem] leading-none tracking-wider text-white uppercase",
        secondary:
          "bg-linear-to-b from-amber-500 to-orange-600 font-sans text-lg leading-none font-black text-orange-50 uppercase",
      },
    },
  },
)

function Button({
  className,
  children,
  variant,
  ...props
}: React.ComponentProps<typeof motion.button> & VariantProps<typeof button>) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      className={twMerge(button({ variant }), className)}
      {...props}>
      {children}
    </motion.button>
  )
}

/**
 * How long each label shows before the buttons animate again. It starts quick
 * to catch the eye, then slows down so it doesn't distract from reading the
 * page.
 */
const FLIP_MS = 2600
const SLOW_FLIP_MS = 6000
const QUICK_FLIPS = 4

/** Stops after about 35 seconds, back on "Refer a hot friend", so the page settles for reading. */
const MAX_FLIPS = 8

/** Lets the buttons sit for a beat after they slide in. */
const FIRST_FLIP_MS = 3500

/** Counts how many times the labels have switched since the banner appeared. */
function useFlipCount(active: boolean): number {
  const [flips, setFlips] = useState(0)

  // Hold off until the banner has animated in, or the first switch happens
  // offscreen. Pausing just stops scheduling, so it resumes where it left off.
  useEffect(() => {
    if (!active || flips >= MAX_FLIPS) return
    const delay =
      flips === 0 ? FIRST_FLIP_MS : flips < QUICK_FLIPS ? FLIP_MS : SLOW_FLIP_MS
    const timer = setTimeout(() => setFlips(flips + 1), delay)
    return () => clearTimeout(timer)
  }, [active, flips])

  return flips
}

/** Each word or letter enters from the right and leaves to the left, a little after the one before it. */
const wordVariants = {
  hidden: { opacity: 0, x: 14 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -14 },
}

const labelVariants = {
  visible: { transition: { staggerChildren: 0.08 } },
  exit: { transition: { staggerChildren: 0.05 } },
}

/** Waits for the Refer button to finish its own switch before "Date?" replays. */
const dateVariants = {
  visible: { transition: { staggerChildren: 0.06 } },
  exit: { transition: { staggerChildren: 0.04, delayChildren: 0.8 } },
}

/** "$500" types in one character at a time, after "Get" has landed. */
const amountVariants = {
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
  exit: wordVariants.exit,
}

/** Each character pops in oversized and springs down to size as it's typed. */
const characterVariants = {
  hidden: { opacity: 0, scale: 1.6 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      opacity: { duration: 0 },
      scale: { type: "spring", stiffness: 600, damping: 14 },
    },
  },
} satisfies Variants

/** "Date?" replays its letters each time `replay` changes. */
function DateButton({ replay }: { replay: number }) {
  const { vip } = useQueryParams()
  const openTallyForm = useOpenTallyForm()

  return (
    <Button
      variant="date"
      aria-label="Date?"
      onClick={() => openTallyForm(vip ? "vipApplication" : "application")}>
      <HeartIcon className="absolute top-0 left-1 motion-safe:animate-float origin-center stroke-white/70 blur-[1.5px]" />
      <HeartIcon
        className="absolute right-1 bottom-0 motion-safe:animate-float origin-center stroke-white/70 blur-[1.5px]"
        style={
          {
            "--float-direction": -1,
          } as React.CSSProperties
        }
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          aria-hidden
          key={replay}
          variants={dateVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="-mr-1.5">
          {Array.from("Date?", (letter, index) => (
            <motion.span
              key={index}
              variants={wordVariants}
              className="inline-block">
              {letter}
            </motion.span>
          ))}
        </motion.div>
      </AnimatePresence>
    </Button>
  )
}

/**
 * "Refer a hot friend, get $500" doesn't fit on the button, so it alternates
 * between the two halves. The $500 half gets a jiggle once it's typed out,
 * since that's the part that makes people tap.
 */
function BountyButton({
  showBounty,
  shining,
}: {
  showBounty: boolean
  shining: boolean
}) {
  const navigate = useNavigate()
  const posthog = usePostHog()

  return (
    <Button
      variant="secondary"
      aria-label="Refer a hot friend, get $500"
      onClick={() => {
        posthog.capture("bounty_button_clicked")
        void navigate({ to: "/bounty", resetScroll: false })
      }}
      // The wiggle's delay lives on the target, or it would also delay the tap feedback
      animate={
        showBounty
          ? {
              rotate: [0, -6, 5, -3, 0],
              transition: { duration: 0.6, delay: 0.9 },
            }
          : {}
      }>
      <span
        aria-hidden
        className={twMerge(
          "pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/45 to-transparent",
          shining && "motion-safe:animate-shine",
        )}
      />
      <AnimatePresence mode="wait" initial={false}>
        {showBounty ? (
          <motion.span
            aria-hidden
            key="bounty"
            variants={labelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex flex-col items-start leading-none">
            <motion.span variants={wordVariants} className="text-sm">
              Get
            </motion.span>
            <motion.span
              variants={amountVariants}
              className="font-leap text-[1.75rem] tracking-wider text-yellow-100 [text-shadow:0_0_12px_rgb(254_240_138/0.8)]">
              {Array.from("$500", (character, index) => (
                <motion.span
                  key={index}
                  variants={characterVariants}
                  className="inline-block origin-bottom">
                  {character}
                </motion.span>
              ))}
            </motion.span>
          </motion.span>
        ) : (
          <motion.span
            aria-hidden
            key="refer"
            variants={labelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="block">
            <motion.span variants={wordVariants} className="inline-block">
              Refer
            </motion.span>{" "}
            <motion.span variants={wordVariants} className="inline-block">
              a
            </motion.span>
            <br />
            <motion.span
              variants={wordVariants}
              className="inline-block text-orange-200">
              hot
            </motion.span>{" "}
            <motion.span variants={wordVariants} className="inline-block">
              friend
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  )
}

// For privacy (without requiring SSR), my phone number is passed as a search parameter embedded in the QR code URL
function TextMeButton({ phone }: { phone: string }) {
  return (
    <a href={`sms:${phone}`} className="no-underline">
      <Button
        variant="secondary"
        className="text-lg/none font-normal normal-case">
        <MessageCircleHeartIcon className="absolute right-2 bottom-3 scale-125 text-orange-200/50 blur-[1px]" />
        Here’s my number
      </Button>
    </a>
  )
}
