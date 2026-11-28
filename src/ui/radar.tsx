import ReactEcs, { Label, UiEntity } from '@dcl/sdk/react-ecs'
import { Color4 } from '@dcl/sdk/math'

const GREEN = Color4.create(0.29, 0.87, 0.5, 1)
const DIM_GREEN = Color4.create(0.29, 0.87, 0.5, 0.35)
const DARK_BG = Color4.create(0.02, 0.06, 0.04, 0.88)
const GLOW_GREEN = Color4.create(0.45, 0.95, 0.55, 1)

export function RadarPanel() {
  return (
    <UiEntity
      uiTransform={{
        display: 'flex',
        flexDirection: 'row',
        positionType: 'absolute',
        position: { right: '2%', top: '8%' },
        width: 620,
        height: 360,
        padding: 12
      }}
      uiBackground={{ color: DARK_BG }}
    >
      <UiEntity uiTransform={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 340, height: 340 }}>
        <UiEntity
          uiTransform={{
            width: 320,
            height: 320,
            borderRadius: 160,
            borderWidth: 2,
            borderColor: GREEN,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          uiBackground={{ color: Color4.create(0.02, 0.06, 0.04, 0.5) }}
        >
          {[80, 160, 240, 320].map((size) => (
            <UiEntity
              uiTransform={{
                positionType: 'absolute',
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 1,
                borderColor: DIM_GREEN
              }}
            />
          ))}
          <UiEntity uiTransform={{ positionType: 'absolute', width: 320, height: 1 }} uiBackground={{ color: DIM_GREEN }} />
          <UiEntity uiTransform={{ positionType: 'absolute', width: 1, height: 320 }} uiBackground={{ color: DIM_GREEN }} />

          <Blip top="28%" left="65%" label="H1" />
          <Blip top="60%" left="68%" label="H2" />
          <Blip top="78%" left="32%" label="H3" />
          <Blip top="38%" left="20%" label="CORE" />
          <Blip top="55%" left="40%" label="BOT" />
        </UiEntity>
      </UiEntity>

      <UiEntity uiTransform={{ display: 'flex', flexDirection: 'column', width: 250, padding: 8 }}>
        <Label value="SURVEILLANCE SECTOR 04" fontSize={16} color={GREEN} />
        <Label value="HYDRA-198X CO-OP RAID" fontSize={10} color={DIM_GREEN} />
        <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', margin: { top: 10 } }}>
          <Stat label="RANGE" value="80M" />
          <Stat label="SCAN" value="" />
          <Stat label="MODE" value="TRACK" />
          <Stat label="MTI" value="ON" />
        </UiEntity>

        <Label value="TRACK TABLE" fontSize={12} color={DIM_GREEN} uiTransform={{ margin: { top: 10 } }} />
        <TrackRow id="H1" brg="048" rng="25.6" hdg="340" spd="372" active={false} />
        <TrackRow id="H2" brg="131" rng="15.2" hdg="080" spd="294" active={false} />
        <TrackRow id="H3" brg="214" rng="33.2" hdg="170" spd="429" active={true} />
        <TrackRow id="CORE" brg="302" rng="22.0" hdg="020" spd="345" active={false} />

        <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', alignItems: 'center', margin: { top: 12 } }}>
          <Label value="SIGNAL" fontSize={10} color={DIM_GREEN} />
          {Array.from({ length: 14 }).map((_, i) => (
            <UiEntity key={i} uiTransform={{ width: 6, height: 14, margin: { left: 2 } }} uiBackground={{ color: GLOW_GREEN }} />
          ))}
        </UiEntity>

        <UiEntity
          uiTransform={{ width: 120, height: 32, margin: { top: 12 }, alignItems: 'center', justifyContent: 'center' }}
          uiBackground={{ color: GREEN }}
        >
          <Label value="TRACK LOCK" fontSize={10} color={Color4.Black()} />
        </UiEntity>
      </UiEntity>
    </UiEntity>
  )
}

function Blip({ top, left, label }: { top: any; left: any; label: string }) {
  return (
    <UiEntity uiTransform={{ positionType: 'absolute', position: { top, left }, width: 8, height: 8, borderRadius: 4 }} uiBackground={{ color: GLOW_GREEN }}>
      <Label value={label} fontSize={8} color={GREEN} uiTransform={{ positionType: 'absolute', position: { top: -14, left: 10 } }} />
    </UiEntity>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <UiEntity uiTransform={{ display: 'flex', flexDirection: 'column', width: 110, margin: { top: 4 } }}>
      <Label value={label} fontSize={8} color={DIM_GREEN} />
      <Label value={value} fontSize={16} color={GREEN} />
    </UiEntity>
  )
}

function TrackRow({ id, brg, rng, hdg, spd, active }: { id: string; brg: string; rng: string; hdg: string; spd: string; active: boolean }) {
  return (
    <UiEntity uiTransform={{ display: 'flex', flexDirection: 'row', width: '100%', margin: { top: 2 } }}>
      <Label value={id} fontSize={10} color={active ? Color4.Black() : GREEN} uiTransform={{ width: 45 }} />
      <Label value={brg} fontSize={10} color={active ? Color4.Black() : GREEN} uiTransform={{ width: 35 }} />
      <Label value={rng} fontSize={10} color={active ? Color4.Black() : GREEN} uiTransform={{ width: 45 }} />
      <Label value={hdg} fontSize={10} color={active ? Color4.Black() : GREEN} uiTransform={{ width: 35 }} />
      <Label value={spd} fontSize={10} color={active ? Color4.Black() : GREEN} />
    </UiEntity>
  )
}



