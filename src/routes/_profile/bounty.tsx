import { createFileRoute, useNavigate } from "@tanstack/react-router"

import { BountyModal } from "@/components/BountyModal"

export const Route = createFileRoute("/_profile/bounty")({
  component: Bounty,
})

function Bounty() {
  const navigate = useNavigate()
  return (
    <BountyModal
      // Keep the visitor where they were on the profile underneath
      onClosed={() => void navigate({ to: "/", resetScroll: false })}
    />
  )
}
