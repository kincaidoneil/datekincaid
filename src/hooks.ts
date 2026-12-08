import { usePostHog } from "@posthog/react"
import confetti from "canvas-confetti"
import { atom, useAtomValue } from "jotai"
import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import { toast } from "sonner"

import { REF_PARAM, getRefCode } from "@/referral"

export const queryParamsAtom = atom<Record<string, string | undefined>>({})

/** Merged query params from all page visits (latest values override) */
export function useQueryParams(): Record<string, string | undefined> {
  return useAtomValue(queryParamsAtom)
}

export function useFontsReady(): boolean {
  const [fontsReady, setFontsReady] = useState(false)
  useLayoutEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true))
  }, [])

  return fontsReady
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}

export function useShareReferralLink(): () => Promise<void> {
  const posthog = usePostHog()
  return useCallback(async () => {
    const refCode = getRefCode()
    const url = new URL("https://datekincaid.com")
    url.searchParams.set(REF_PARAM, refCode)

    const shareData: ShareData = {
      title: "Date Kincaid",
      text: "i found you a man",
      url: url.toString(),
    }

    // Celebrate and count only once the link actually went somewhere
    const succeeded = (method: "share" | "copy") => {
      triggerConfetti()
      posthog.capture("referral_shared", { ref_code: refCode, method })
    }

    const copyInstead = async () => {
      try {
        await navigator.clipboard.writeText(url.toString())
        succeeded("copy")
        toast("Copied link to clipboard!")
      } catch {
        // Some webviews block the clipboard, so hand over the link to copy by hand
        toast("Copy this link:", {
          description: url.toString(),
          duration: 15000,
        })
      }
    }

    // Desktop Firefox and some webviews have no share sheet at all.
    const canShare =
      "share" in navigator &&
      (!("canShare" in navigator) || navigator.canShare(shareData))
    if (!canShare) {
      await copyInstead()
      return
    }

    void navigator.share(shareData).then(
      () => succeeded("share"),
      (error: unknown) => {
        // Closing the share sheet isn't a failure, so don't copy behind their back.
        if (error instanceof DOMException && error.name === "AbortError") return
        void copyInstead()
      },
    )
  }, [posthog])
}

function fire(particleRatio: number, opts: confetti.Options) {
  confetti({
    origin: { y: 0.7 },
    zIndex: 9999,
    disableForReducedMotion: true,
    ...opts,
    particleCount: Math.floor(200 * particleRatio),
  })
}

function triggerConfetti() {
  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  })
  fire(0.2, {
    spread: 60,
  })
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  })
  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  })
  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  })
}
