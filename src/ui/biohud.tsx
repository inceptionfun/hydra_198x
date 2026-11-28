import ReactEcs, { Label, UiEntity } from '@dcl/sdk/react-ecs'
import { Color4 } from '@dcl/sdk/math'
import { SceneLayout } from '../config'
import { session } from '../state/session'
import { hydra } from '../entities/hydra'
import { battlestations } from '../entities/battlestation'

const WHITE = Color4.White()
const BLACK = Color4.Black()
const UI_BLUE = Color4.create(0.16, 0.16, 0.71, 1)
const UI_DARK_BLUE = Color4.create(0.0, 0.0, 0.23, 1)
const HUD_BG = Color4.create(0.69, 0.69, 0.69, 1)
const HEALTH_GREEN = Color4.create(0.0, 1.0, 0.0, 1)
const HEALTH_DARK = Color4.create(0.0, 0.33, 0.0, 1)
const PANEL_RED = Color4.create(0.35, 0.0, 0.06, 1)
const PANEL_GREEN = Color4.create(0.0, 0.25, 0.0, 1)
const PANEL_SCORE = Color4.create(0.29, 0.0, 0.08, 1)
const PANEL_WEAPON = Color4.create(0.0, 0.0, 0.33, 1)
const TEXT_RED = Color4.create(1.0, 0.0, 0.0, 1)
const TEXT_PURPLE = Color4.create(0.84, 0.0, 0.84, 1)
const CYAN = Color4.create(0.0, 1.0, 1.0, 1)

export function BioHud({ timerText, corePercent }: { timerText: string; corePercent: number }) {
  const station = battlestations.getLocalStation()
  const turretHp = station ? Math.round(station.health) : 100
  const score = session.headshots * 500 + session.shotsHit * 100
  const hpWidth = `${Math.max(0, Math.min(100, corePercent))}%` as any
  const hpColor = corePercent < 30 ? TEXT_RED : HEALTH_GREEN

  return (
    <UiEntity uiTransform={{ display: 'flex', flexDirection: 'column', positionType: 'absolute', position: { top: 0, left: 0, right: 0, bottom: 0 }, width: 'auto', height: 'auto' }}>
      {/* Top bar */}
      <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', height: 24 }} uiBackground={{ color: UI_BLUE }}>
        <UiEntity uiTransform={{ width: 150, height: 20, margin: 4, alignItems: 'center', justifyContent: 'center' }} uiBackground={{ color: UI_BLUE }}>
          <Label value="AREA: HYDRA-198X" fontSize={7} color={WHITE} />
        </UiEntity>
        <UiEntity uiTransform={{ flex: 1, height: 20, margin: 4, alignItems: 'center', justifyContent: 'center' }} uiBackground={{ color: UI_DARK_BLUE }}>
          <Label value={timerText} fontSize={10} color={WHITE} />
        </UiEntity>
        <UiEntity uiTransform={{ width: 150, height: 20, margin: 4, alignItems: 'center', justifyContent: 'center' }} uiBackground={{ color: UI_BLUE }}>
          <Label value={`TURRET HP: ${turretHp}`} fontSize={7} color={WHITE} />
        </UiEntity>
      </UiEntity>

      {/* Spacer for the 3D viewport */}
      <UiEntity uiTransform={{ flex: 1 }} />

      {/* Bottom HUD */}
      <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', height: 64, padding: 4 }} uiBackground={{ color: HUD_BG }}>
        {/* Portrait / attack status */}
        <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', width: 180, height: 56, borderWidth: 2, borderColor: BLACK }} uiBackground={{ color: PANEL_RED }}>
          <UiEntity uiTransform={{ width: 44, height: '100%', alignItems: 'center', justifyContent: 'center' }} uiBackground={{ color: BLACK }}>
            <Label value=">:(" fontSize={7} color={HEALTH_GREEN} />
          </UiEntity>
          <UiEntity uiTransform={{ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Label value="ATTACKING:" fontSize={6} color={TEXT_RED} />
            <Label value={hydra.phaseLabel} fontSize={7} color={TEXT_PURPLE} />
          </UiEntity>
        </UiEntity>

        {/* Health */}
        <UiEntity uiTransform={{ display: 'flex', flexDirection: 'column', width: 110, height: 56, padding: 3, alignItems: 'center', borderWidth: 2, borderColor: BLACK }} uiBackground={{ color: BLACK }}>
          <Label value="HEALTH" fontSize={7} color={HEALTH_GREEN} />
          <UiEntity uiTransform={{ width: 90, height: 18, margin: { top: 5 } }} uiBackground={{ color: BLACK }}>
            <UiEntity uiTransform={{ width: hpWidth, height: '100%' }} uiBackground={{ color: hpColor }} />
            <Label value={`${Math.round(corePercent)}%`} fontSize={8} color={HEALTH_GREEN} uiTransform={{ positionType: 'absolute', position: { bottom: 5, left: 5 } }} />
          </UiEntity>
        </UiEntity>

        {/* Minimap */}
        <UiEntity uiTransform={{ display: 'flex', width: 90, height: 56, borderWidth: 2, borderColor: BLACK, positionType: 'relative' }} uiBackground={{ color: PANEL_GREEN }}>
          <UiEntity uiTransform={{ positionType: 'absolute', position: { top: 20, left: 0 }, width: '100%', height: 1 }} uiBackground={{ color: HEALTH_GREEN }} />
          <UiEntity uiTransform={{ positionType: 'absolute', position: { top: 40, left: 0 }, width: '100%', height: 1 }} uiBackground={{ color: HEALTH_GREEN }} />
          <UiEntity uiTransform={{ positionType: 'absolute', position: { top: 60, left: 0 }, width: '100%', height: 1 }} uiBackground={{ color: HEALTH_GREEN }} />
          <UiEntity uiTransform={{ positionType: 'absolute', position: { top: 0, left: 40 }, width: 1, height: '100%' }} uiBackground={{ color: HEALTH_GREEN }} />
          <UiEntity uiTransform={{ positionType: 'absolute', position: { top: 0, left: 80 }, width: 1, height: '100%' }} uiBackground={{ color: HEALTH_GREEN }} />
          <UiEntity uiTransform={{ positionType: 'absolute', position: { top: 45, left: 72 }, width: 6, height: 6 }} uiBackground={{ color: WHITE }} />
        </UiEntity>

        {/* Score + weapon */}
        <UiEntity uiTransform={{ display: 'flex', flexDirection: 'column', flex: 1, height: 96, borderWidth: 2, borderColor: BLACK }}>
          <UiEntity uiTransform={{ flex: 1, alignItems: 'flex-end', justifyContent: 'center', padding: { right: 10 } }} uiBackground={{ color: PANEL_SCORE }}>
            <Label value={`${score}`} fontSize={10} color={TEXT_RED} />
          </UiEntity>
          <UiEntity uiTransform={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10 }} uiBackground={{ color: PANEL_WEAPON }}>
            <Label value="PERISCOPE" fontSize={6} color={CYAN} />
            <Label value={station && station.shieldActive ? 'SHIELD UP' : 'SHIELD READY'} fontSize={6} color={CYAN} />
          </UiEntity>
        </UiEntity>

        {/* Vertical indicator */}
        <UiEntity uiTransform={{ display: 'flex', flexDirection: 'column', width: 10, height: 56, padding: { left: 5 } }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <UiEntity key={i} uiTransform={{ flex: 1, margin: { top: 2 } }} uiBackground={{ color: HEALTH_GREEN }} />
          ))}
        </UiEntity>
      </UiEntity>
    </UiEntity>
  )
}



