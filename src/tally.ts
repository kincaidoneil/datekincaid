import { usePostHog } from "@posthog/react"
import { useCallback } from "react"

import { getRefCode } from "@/referral"

/** The subset of Tally's popup API we use: https://developers.tally.so/widgets/popups */
interface TallyPopupOptions {
  layout?: "default" | "modal"
  width?: number
  hiddenFields?: Record<string, string>
  onOpen?: () => void
  onClose?: () => void
  onSubmit?: () => void
}

declare global {
  interface Window {
    // Loaded from tally.so by the profile route, so it's missing until that script runs.
    Tally?: {
      openPopup: (formId: string, options?: TallyPopupOptions) => void
    }
  }
}

const FORMS = {
  application: { id: "wM5APk", submitEvent: "application_submitted" },
  vipApplication: { id: "3NPp5l", submitEvent: "application_submitted" },
  nomination: { id: "eqkXbe", submitEvent: "nomination_submitted" },
} as const

export type TallyForm = keyof typeof FORMS

let popupOpen = false

/** Lets the bounty sheet ignore Escape while a Tally popup is on top of it. */
export function isTallyPopupOpen(): boolean {
  return popupOpen
}

/**
 * Opens a Tally form as a popup and records its submission in PostHog, which
 * otherwise can't see what happens inside Tally's iframe.
 */
export function useOpenTallyForm(): (form: TallyForm) => void {
  const posthog = usePostHog()
  return useCallback(
    (form: TallyForm) => {
      const { id, submitEvent } = FORMS[form]
      const hiddenFields = { ref: getRefCode() }

      posthog.capture("form_opened", { form })

      if (!window.Tally) {
        // The script hasn't loaded (slow network or blocked), so fall back to Tally's own page.
        const url = new URL(`https://tally.so/r/${id}`)
        url.searchParams.set("ref", hiddenFields.ref)
        window.open(url, "_blank", "noopener")
        return
      }

      window.Tally.openPopup(id, {
        layout: "modal",
        width: 1000,
        hiddenFields,
        onOpen: () => {
          popupOpen = true
        },
        onClose: () => {
          popupOpen = false
        },
        onSubmit: () => posthog.capture(submitEvent, { form }),
      })
    },
    [posthog],
  )
}
