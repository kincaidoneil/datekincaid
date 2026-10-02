import { useNavigate } from "@tanstack/react-router"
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
            <DateButton />
          </motion.div>
        </motion.div>

        <motion.div variants={childVariants}>
          <motion.div style={{ y: y2 }}>
            {phone ? (
              <TextMeButton phone={phone} />
            ) : (
              <BountyButton visible={shouldAnimate} />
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

function DateButton() {
  const { vip } = useQueryParams()
  const openTallyForm = useOpenTallyForm()

  return (
    <Button
      variant="date"
      onClick={() => openTallyForm(vip ? "vipApplication" : "application")}>
      <HeartIcon className="animate-float absolute top-0 left-1 origin-center stroke-white/70 blur-[1.5px]" />
      <HeartIcon
        className="animate-float absolute right-1 bottom-0 origin-center stroke-white/70 blur-[1.5px]"
        style={
          {
            "--float-direction": -1,
          } as React.CSSProperties
        }
      />
      <div className="-mr-1.5">Date?</div>
    </Button>
  )
}

/**
 * How long each label shows before the button switches to the other one. It
 * starts quick to catch the eye, then slows down so it doesn't distract from
 * reading the page.
 */
const BOUNTY_FLIP_MS = 2600
const BOUNTY_SLOW_FLIP_MS = 6000
const BOUNTY_QUICK_FLIPS = 4

/** Lets "Refer a hot friend" sit for a beat after the button slides in. */
const BOUNTY_FIRST_FLIP_MS = 3500

/** Each word enters from the right and leaves to the left, a little after the one before it. */
const wordVariants = {
  hidden: { opacity: 0, x: 14 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -14 },
}

const labelVariants = {
  visible: { transition: { staggerChildren: 0.08 } },
  exit: { transition: { staggerChildren: 0.05 } },
}

/** "$500" types in one character at a time, after "Get" has landed. */
const amountVariants = {
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
  exit: wordVariants.exit,
}

const characterVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0 } },
}

/**
 * "Refer a hot friend, get $500" doesn't fit on the button, so it alternates
 * between the two halves. The $500 half gets a jiggle once it's typed out,
 * since that's the part that makes people tap.
 */
function BountyButton({ visible }: { visible: boolean }) {
  const navigate = useNavigate()
  const [showBounty, setShowBounty] = useState(false)

  // Hold off until the banner has animated in, or the first switch happens offscreen.
  useEffect(() => {
    if (!visible) return
    let flips = 0
    let timer = setTimeout(function flip() {
      setShowBounty((shown) => !shown)
      flips += 1
      timer = setTimeout(
        flip,
        flips < BOUNTY_QUICK_FLIPS ? BOUNTY_FLIP_MS : BOUNTY_SLOW_FLIP_MS,
      )
    }, BOUNTY_FIRST_FLIP_MS)
    return () => clearTimeout(timer)
  }, [visible])

  return (
    <Button
      variant="secondary"
      aria-label="Refer a hot friend, get $500"
      onClick={() => void navigate({ to: "/bounty", resetScroll: false })}
      animate={
        showBounty ? { rotate: [0, -6, 5, -3, 0], scale: [1, 1.08, 1] } : {}
      }
      transition={{ duration: 0.6, delay: 0.9 }}>
      <span
        aria-hidden
        className="motion-safe:animate-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/45 to-transparent"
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
                <motion.span key={index} variants={characterVariants}>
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
