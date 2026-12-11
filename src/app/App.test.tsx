import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { strings } from '../content/strings'
import type { TrialRecord } from '../game/types'
import { downloadSession } from '../telemetry/exportSession'
import App from './App'

vi.mock('../telemetry/exportSession', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../telemetry/exportSession')>()
  return {
    ...actual,
    downloadSession: vi.fn(),
  }
})

const SAMPLE_TRIAL: TrialRecord = {
  stimulus: {
    word: 'AZUL',
    wordColor: 'blue',
    inkColor: 'red',
    condition: 'incongruent',
  },
  isiMs: 600,
  stimulusOnsetMs: 1000,
  responseAtMs: 1500,
  responseTimeMs: 500,
  playerResponse: 'red',
  isCorrect: true,
  timedOut: false,
  responseDevice: 'pointer',
  visibilityLost: false,
}

// The real BlockScreen runs timed trials; this test checks the screen flow and
// that recorded trials reach the JSON download on the result screen.
const FINISH_BLOCK = 'test: finish block'
vi.mock('../screens/BlockScreen', () => ({
  BlockScreen: ({
    onTrialComplete,
    onComplete,
  }: {
    onTrialComplete?: (record: TrialRecord) => void
    onComplete: () => void
  }) => (
    <button
      type="button"
      onClick={() => {
        onTrialComplete?.(SAMPLE_TRIAL)
        onComplete()
      }}
    >
      {FINISH_BLOCK}
    </button>
  ),
}))

describe('App session shell', () => {
  beforeEach(() => {
    vi.mocked(downloadSession).mockClear()
  })

  it('blocks starting a session without a participant code', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: strings.start.begin }))
    fireEvent.click(
      screen.getByRole('button', { name: strings.setup.startSession }),
    )

    expect(
      screen.getByText(strings.setup.participantCodeRequired),
    ).toBeInTheDocument()
    expect(screen.getByText(strings.setup.title)).toBeInTheDocument()
    expect(downloadSession).not.toHaveBeenCalled()
  })

  it('walks from start to result through the blocks and downloads the JSON', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: strings.start.begin }))
    fireEvent.change(screen.getByLabelText(strings.setup.participantCode), {
      target: { value: 'P-014' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: strings.setup.startSession }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: strings.instructions.continue }),
    )

    // practice → baseline → stroop (titles in Portuguese, never the BlockId)
    const nextBlockNames = [
      strings.transition.blockName.baseline,
      strings.transition.blockName.stroop,
    ] as const
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(
        screen.getByRole('button', { name: FINISH_BLOCK }),
      )
      if (i < 2) {
        expect(
          screen.getByRole('heading', { name: nextBlockNames[i] }),
        ).toBeInTheDocument()
        expect(screen.queryByRole('heading', { name: 'baseline' })).toBeNull()
        fireEvent.click(
          screen.getByRole('button', { name: strings.transition.continue }),
        )
      }
    }

    expect(screen.getByText(strings.result.done)).toBeInTheDocument()
    expect(screen.queryByText(/\d/)).not.toBeInTheDocument()

    expect(downloadSession).toHaveBeenCalledTimes(1)
    const json = vi.mocked(downloadSession).mock.calls[0]?.[0]
    expect(json).toBeDefined()
    if (!json) return
    expect(json.player_id).toBe('P-014')
    expect(json.trials).toHaveLength(3)
    expect(json.trials.map((t) => t.block)).toEqual([
      'practice',
      'baseline',
      'stroop',
    ])
    expect(json.summary.total_trials).toBe(2)
  })
})
