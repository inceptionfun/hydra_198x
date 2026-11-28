import ReactEcs, { Label, ReactEcsRenderer, UiEntity } from '@dcl/sdk/react-ecs'
import { Color4 } from '@dcl/sdk/math'
import { DEBUG_UI, defaultTuning, resetTuning, tuning } from '../config'
import { hydra } from '../entities/hydra'
import { battlestations } from '../entities/battlestation'
import { session } from '../state/session'
import { periscope } from '../systems/periscope'
import { gameLoop } from '../systems/gameLoop'
import { RadarPanel } from './radar'
import { BioHud } from './biohud'

export const hudState = {
  debugOpen: false
}

export function setupUi(): void {
  ReactEcsRenderer.setUiRenderer(uiComponent)
}

export function toggleDebugPanel(): void {
  hudState.debugOpen = !hudState.debugOpen
}

function fmtTime(totalSeconds: number): string {
  if (totalSeconds >= 360000) return ''
  const s = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(s / 60)
  const seconds = s % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

function uiComponent() {
  const timerText = fmtTime(session.timeLeftSeconds)
  const station = battlestations.getLocalStation()
  const headsDown = hydra.heads.filter((head) => head.down).length
  const corePercent = hydra.coreMaxHp > 0 ? Math.max(0, (hydra.coreHp / hydra.coreMaxHp) * 100) : 100
  const healthPercent = station ? Math.max(0, station.health) : 100
  const shieldReady = station ? Date.now() >= station.shieldCooldownUntil && !station.shieldActive : false

  return [
    <BioHud timerText={timerText} corePercent={corePercent} />,
    session.phase === 'victory' ? endOverlay('MISSION ACCOMPLISHED', 'Core destroyed. Hydra down.', timerText, true) : null,
    session.phase === 'defeat' ? endOverlay('MISSION FAILED', 'Time expired. The Hydra survives.', timerText, false) : null,
    session.localPlayerInLimbo ? limboOverlay(session.limboSecondsLeft) : null,
    DEBUG_UI && hudState.debugOpen ? debugPanel() : null,
    periscope.isPeriscope ? periscopeAimLabel() : null,
    periscope.isPeriscope ? <RadarPanel /> : null
  ]
}

function topHud(timerText: string, headsDown: number, corePercent: number) {
  return (
    <UiEntity
      uiTransform={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        positionType: 'absolute',
        position: { top: '4%', left: '50%' },
        width: 'auto',
        height: 'auto'
      }}
    >
      <Label value="HYDRA-198X" fontSize={28} color={Color4.fromHexString('#ff4f6b')} textAlign="middle-center" />
      <Label value={timerText} fontSize={42} color={Color4.White()} textAlign="middle-center" />
      <Label
        value={`HEADS DOWN: ${headsDown}/3   CORE: ${corePercent.toFixed(0)}%`}
        fontSize={18}
        color={Color4.fromHexString('#ffd34d')}
        textAlign="middle-center"
      />
    </UiEntity>
  )
}

function bottomPrompt(shieldReady: boolean) {
  return (
    <UiEntity
      uiTransform={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        positionType: 'absolute',
        position: { bottom: '4%', left: '50%' },
        width: 'auto',
        height: 'auto'
      }}
    >
      <Label
        value="[E] TOGGLE PERISCOPE   [CLICK] FIRE   [RMB] SHIELD   [F4] DEBUG"
        fontSize={14}
        color={Color4.White()}
        textAlign="middle-center"
      />
      <Label
        value={shieldReady ? 'SHIELD READY' : 'SHIELD CHARGING'}
        fontSize={14}
        color={shieldReady ? Color4.create(0, 1, 1, 1) : Color4.Gray()}
        textAlign="middle-center"
      />
      <Label value={session.hudWarning} fontSize={16} color={Color4.Red()} textAlign="middle-center" />
    </UiEntity>
  )
}

function endOverlay(title: string, subtitle: string, timerText: string, victory: boolean) {
  const accuracy = (session.accuracy * 100).toFixed(0)
  return (
    <UiEntity
      uiTransform={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        positionType: 'absolute',
        position: { top: 0, bottom: 0, left: 0, right: 0 },
        width: 'auto',
        height: 'auto'
      }}
      uiBackground={{ color: Color4.create(0, 0, 0, 0.55) }}
    >
      <Label value={title} fontSize={52} color={victory ? Color4.Yellow() : Color4.Red()} textAlign="middle-center" />
      <Label value={subtitle} fontSize={20} color={Color4.White()} textAlign="middle-center" />
      <Label value={`CLEAR TIME: ${timerText}`} fontSize={18} color={Color4.create(0, 1, 1, 1)} textAlign="middle-center" />
      <Label
        value={`SHOTS: ${session.shotsFired}   HITS: ${session.shotsHit}   ACCURACY: ${accuracy}%`}
        fontSize={16}
        color={Color4.White()}
        textAlign="middle-center"
      />
      <UiEntity
        uiTransform={{ width: 220, height: 48, margin: { top: 16 } }}
        uiBackground={{ color: Color4.create(0.2, 0.9, 0.3, 1) }}
        onMouseDown={() => gameLoop.restart()}
      >
        <Label value="[R] PLAY AGAIN" fontSize={18} color={Color4.Black()} textAlign="middle-center" />
      </UiEntity>
    </UiEntity>
  )
}

function periscopeAimLabel() {
  return (
    <UiEntity
      uiTransform={{
        display: 'flex',
        positionType: 'absolute',
        position: { left: '50%', top: '12%' },
        width: 'auto',
        height: 'auto'
      }}
    >
      <Label value="[INERTIAL AIM]" fontSize={12} color={Color4.create(1, 0.85, 0.1, 1)} textAlign="middle-center" />
    </UiEntity>
  )
}

function limboOverlay(secondsLeft: number) {
  return (
    <UiEntity
      uiTransform={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        positionType: 'absolute',
        position: { top: '10%', left: '50%' },
        width: 'auto',
        height: 'auto'
      }}
    >
      <Label value="BATTLESTATION DESTROYED" fontSize={24} color={Color4.Red()} textAlign="middle-center" />
      <Label value={`RETURNING IN ${Math.ceil(secondsLeft)}s`} fontSize={32} color={Color4.White()} textAlign="middle-center" />
    </UiEntity>
  )
}

function debugPanel() {
  return (
    <UiEntity
      uiTransform={{
        display: 'flex',
        flexDirection: 'column',
        positionType: 'absolute',
        position: { right: '2%', top: '5%' },
        width: 'auto',
        height: 'auto',
        padding: 12
      }}
      uiBackground={{ color: Color4.create(0.05, 0.05, 0.08, 0.92) }}
    >
      <Label value="DEBUG TUNING" fontSize={18} color={Color4.Yellow()} textAlign="middle-left" />
      {debugRow('aimLag', tuning.periscopeAimLag, () => { tuning.periscopeAimLag = clamp(tuning.periscopeAimLag - 0.5, 0.5, 15) }, () => { tuning.periscopeAimLag = clamp(tuning.periscopeAimLag + 0.5, 0.5, 15) })}
      {debugRow('headRegen', tuning.headRegenSeconds, () => { tuning.headRegenSeconds = clamp(tuning.headRegenSeconds - 1, 2, 60) }, () => { tuning.headRegenSeconds = clamp(tuning.headRegenSeconds + 1, 2, 60) })}
      {debugRow('breathTelegraph', tuning.dragonBreathTelegraphSeconds, () => { tuning.dragonBreathTelegraphSeconds = clamp(tuning.dragonBreathTelegraphSeconds - 0.2, 0.5, 8) }, () => { tuning.dragonBreathTelegraphSeconds = clamp(tuning.dragonBreathTelegraphSeconds + 0.2, 0.5, 8) })}
      {debugRow('dmgScale', tuning.damageScalingPerPlayer, () => { tuning.damageScalingPerPlayer = clamp(tuning.damageScalingPerPlayer - 0.05, 0, 2) }, () => { tuning.damageScalingPerPlayer = clamp(tuning.damageScalingPerPlayer + 0.05, 0, 2) })}
      {debugRow('timerSpeed', tuning.timerSpeed, () => { tuning.timerSpeed = clamp(tuning.timerSpeed - 0.1, 0.1, 5) }, () => { tuning.timerSpeed = clamp(tuning.timerSpeed + 0.1, 0.1, 5) })}
      {debugRow('players', session.playerCount, () => {}, () => {})}
      {debugRow('dmgScaleActual', Number(session.damageScale.toFixed(3)), () => {}, () => {})}
      <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', margin: { top: 8 } }}>
        <UiEntity uiTransform={{ width: 'auto', height: 'auto', padding: 6 }} uiBackground={{ color: Color4.create(0.8, 0.3, 0.3, 1) }} onMouseDown={() => resetTuning()}>
          <Label value="RESET" fontSize={12} color={Color4.White()} />
        </UiEntity>
        <UiEntity uiTransform={{ width: 'auto', height: 'auto', padding: 6, margin: { left: 8 } }} uiBackground={{ color: Color4.create(0.3, 0.6, 0.9, 1) }} onMouseDown={() => console.log(JSON.stringify(tuning, null, 2))}>
          <Label value="DUMP CONFIG" fontSize={12} color={Color4.White()} />
        </UiEntity>
      </UiEntity>
    </UiEntity>
  )
}

function debugRow(label: string, value: number, onDec: () => void, onInc: () => void) {
  return (
    <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', alignItems: 'center', margin: { top: 4 } }}>
      <Label value={label} fontSize={12} color={Color4.White()} uiTransform={{ width: 110 }} />
      <UiEntity uiTransform={{ width: 28, height: 24, padding: 2 }} uiBackground={{ color: Color4.Gray() }} onMouseDown={onDec}>
        <Label value="-" fontSize={12} color={Color4.Black()} />
      </UiEntity>
      <Label value={value.toFixed(2)} fontSize={12} color={Color4.Yellow()} uiTransform={{ width: 70 }} />
      <UiEntity uiTransform={{ width: 28, height: 24, padding: 2 }} uiBackground={{ color: Color4.Gray() }} onMouseDown={onInc}>
        <Label value="+" fontSize={12} color={Color4.Black()} />
      </UiEntity>
    </UiEntity>
  )
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}






