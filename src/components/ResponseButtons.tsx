import { strings } from '../content/strings'
import { COLOR_ORDER, COLOR_WORDS } from '../game/colors'
import type { ColorId } from '../game/types'
import styles from './ResponseButtons.module.css'

export type ResponseButtonsProps = {
  onResponse: (color: ColorId, timeStamp: number) => void
  feedbackColor?: ColorId | null
  feedbackCorrect?: boolean
}
/**
 * Fixed 2×2 response pad (RNF02). Order comes from game/colors.ts and must
 * not change during a session. Press feedback is visual only; the response
 * is taken on pointerdown (timing.md).
 */
export function ResponseButtons({
  onResponse,
  feedbackColor = null,
  feedbackCorrect = false,
}: ResponseButtonsProps) {
  return (
    <div
      className={styles.root}
      role="group"
      aria-label={strings.responseButtons.groupLabel}
    >
      {COLOR_ORDER.map((color) => (
     <button
  key={color}
  type="button"
  className={[
    styles.button,
    feedbackColor === color
      ? feedbackCorrect
        ? styles.hit
        : styles.error
      : '',
  ].filter(Boolean).join(' ')}
  onPointerDown={(event) => onResponse(color, event.timeStamp)}
>
  {COLOR_WORDS[color]}
  {feedbackColor === color && !feedbackCorrect ? (
    <span className={styles.errorMark} aria-hidden="true">—</span>
  ) : null}
</button>
      ))}
    </div>
  )
}
