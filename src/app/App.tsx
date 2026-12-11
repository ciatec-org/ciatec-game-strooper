import { useEffect, useReducer, useRef, useState } from 'react'
import { BlockScreen } from '../screens/BlockScreen'
import { InstructionsScreen } from '../screens/InstructionsScreen'
import { ResultScreen } from '../screens/ResultScreen'
import { SetupScreen } from '../screens/SetupScreen'
import { StartScreen } from '../screens/StartScreen'
import { TransitionScreen } from '../screens/TransitionScreen'
import { buildSessionJson, downloadSession } from '../telemetry/exportSession'
import { createRecorder, type SessionRecorder } from '../telemetry/recorder'
import {
  createSessionState,
  currentBlockId,
  sessionReduce,
} from './sessionMachine'

const APP_VERSION = '0.0.0'
const DEFAULT_FRAME_INTERVAL_MS = 16.7

/**
 * Session shell (B-04 / SPEC-05) wired to the telemetry recorder and JSON
 * download on the result screen (SPEC-07 / T-04.2.2).
 */
function App() {
  const [session, dispatch] = useReducer(sessionReduce, undefined, createSessionState)
  // Drawn once per session; goes into the JSON as rng_seed.
  const [rngSeed] = useState(() => Math.floor(Math.random() * 2 ** 32))
  const recorderRef = useRef<SessionRecorder | null>(null)
  const downloadedRef = useRef(false)
  const blockId = currentBlockId(session)

  useEffect(() => {
    if (session.screen !== 'result' || downloadedRef.current) return
    const recorder = recorderRef.current
    if (!recorder) return
    downloadedRef.current = true
    downloadSession(buildSessionJson(recorder))
  }, [session.screen])

  switch (session.screen) {
    case 'start':
      return (
        <StartScreen
          onBegin={() => {
            dispatch({ type: 'BEGIN' })
          }}
        />
      )
    case 'setup':
      return (
        <SetupScreen
          participantCode={session.participantCode}
          colorblindMode={session.colorblindMode}
          setupBlocked={session.setupBlocked}
          onParticipantCodeChange={(code) => {
            dispatch({ type: 'SET_PARTICIPANT_CODE', code })
          }}
          onColorblindModeChange={(enabled) => {
            dispatch({ type: 'SET_COLORBLIND_MODE', enabled })
          }}
          onStartSession={() => {
            const playerId = session.participantCode.trim()
            if (playerId.length > 0 && !recorderRef.current) {
              recorderRef.current = createRecorder({
                sessionId: crypto.randomUUID(),
                playerId,
                timestamp: new Date().toISOString(),
                appVersion: APP_VERSION,
                frameIntervalMs: DEFAULT_FRAME_INTERVAL_MS,
                colorblindMode: session.colorblindMode,
                rngSeed,
              })
            }
            dispatch({ type: 'START_SESSION' })
          }}
        />
      )
    case 'instructions':
      return (
        <InstructionsScreen
          onContinue={() => {
            dispatch({ type: 'CONTINUE_INSTRUCTIONS' })
          }}
        />
      )
    case 'transition':
      if (!blockId) return null
      return (
        <TransitionScreen
          blockId={blockId}
          onContinue={() => {
            dispatch({ type: 'CONTINUE_TRANSITION' })
          }}
        />
      )
    case 'block':
      if (!blockId) return null
      return (
        <BlockScreen
          key={blockId}
          blockId={blockId}
          seed={rngSeed}
          onTrialComplete={(record) => {
            recorderRef.current?.recordTrial(blockId, record)
          }}
          onComplete={() => {
            dispatch({ type: 'BLOCK_COMPLETE' })
          }}
        />
      )
    case 'result':
      return <ResultScreen />
    default:
      return null
  }
}

export default App
