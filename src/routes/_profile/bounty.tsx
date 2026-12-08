import {
  createFileRoute,
  useCanGoBack,
  useNavigate,
  useRouter,
} from "@tanstack/react-router"

import { BountyModal } from "@/components/BountyModal"

export const Route = createFileRoute("/_profile/bounty")({
  component: Bounty,
})

function Bounty() {
  const router = useRouter()
  const canGoBack = useCanGoBack()
  const navigate = useNavigate()

  // Opened from the profile: step back, so Back doesn't reopen the sheet.
  // Landed here directly: swap in the profile instead of adding to history.
  const close = () => {
    if (canGoBack) {
      router.history.back()
    } else {
      void navigate({ to: "/", replace: true, resetScroll: false })
    }
  }

  return <BountyModal onClosed={close} />
}
