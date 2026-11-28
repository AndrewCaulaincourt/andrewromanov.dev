import { Check, Copy } from 'lucide-react'

interface PhoneCopyPillProps {
  phone: string
  copiedLabel: string
  copied: boolean
  onCopy: () => void
}

export function PhoneCopyPill({ phone, copiedLabel, copied, onCopy }: PhoneCopyPillProps) {
  return (
    <button
      type="button"
      className={`contact-copy-pill af-btn${copied ? ' is-copied' : ''}`}
      data-af-dir="up"
      data-af-side="right"
      aria-label={copied ? copiedLabel : phone}
      onClick={onCopy}
    >
      <span className="copy-pill-label-stack">
        <span className="copy-pill-text copy-pill-text--default" aria-hidden={copied}>
          {phone}
        </span>
        <span className="copy-pill-text copy-pill-text--copied" aria-hidden={!copied}>
          {copiedLabel}
        </span>
      </span>

      <span className="af-ui" data-af-ui="true" aria-hidden="true">
        <span className="af-fill" />
        <span className="af-clip-label">
          <span className="copy-pill-label-stack">
            <span className="copy-pill-text copy-pill-text--default">{phone}</span>
            <span className="copy-pill-text copy-pill-text--copied">{copiedLabel}</span>
          </span>
        </span>
        <span className="af-circle">
          <Copy className="af-svg af-svg-out copy-pill-copy-icon" />
          <Copy className="af-svg af-svg-in copy-pill-copy-icon" />
          <Check className="copy-pill-check-icon" />
        </span>
      </span>
    </button>
  )
}
