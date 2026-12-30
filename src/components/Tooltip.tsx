import { AnimatePresence, motion } from "motion/react"
import { useEffect, useId, useRef, useState } from "react"

interface Props {
  content: string
  children: React.ReactNode
}

/** Opens on hover for a mouse, and on press for touch and keyboard. */
export function Tooltip({ content, children }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    // Safari doesn't focus a tapped button, so there's no blur event to close on
    const closeOnPressOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false)
    }

    window.addEventListener("keydown", closeOnEscape)
    window.addEventListener("pointerdown", closeOnPressOutside)
    return () => {
      window.removeEventListener("keydown", closeOnEscape)
      window.removeEventListener("pointerdown", closeOnPressOutside)
    }
  }, [open])

  return (
    <span
      ref={root}
      className="relative inline-block"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false)
      }}>
      <button
        type="button"
        className="cursor-default"
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}>
        {children}
      </button>

      {/* Padding instead of an offset, so the mouse can move onto the tooltip without leaving */}
      <span className="absolute bottom-full left-1/2 z-20 -translate-x-1/2 pb-2 empty:hidden">
        <AnimatePresence>
          {open && (
            <motion.span
              id={id}
              role="tooltip"
              className="block origin-bottom rounded-full bg-slate-900 px-3 py-1.5 text-sm whitespace-nowrap text-slate-50 shadow-lg"
              initial={{ opacity: 0, scale: 0.9, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 4 }}
              transition={{ duration: 0.15, ease: "easeOut" }}>
              {content}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  )
}
