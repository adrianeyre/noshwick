import { type ReactNode, useId } from 'react';
import { canVibrate, vibrate } from '../haptics.ts';
import { QualitySelect } from '../quality/QualitySelect.tsx';
import { useDeviceStillness } from '../stillness.ts';
import { text } from '../text.ts';
import { MOTION_CHOICES, type MotionChoice, SENSITIVITY, settings, type SettingValues, toSensitivity } from './settings.ts';
import { TrySteering } from './TrySteering.tsx';
import { useSettings } from './useSettings.ts';

const words = text.settings;

/** Milliseconds of vibration that show what turning it on does. */
const SAMPLE = 60;

function change(changes: Partial<SettingValues>): void {
  settings.change(changes);
}

/** Something to turn on or off, with a sentence about it. */
function Toggle({ label, about, isOn, onChange }: { label: string; about?: string | undefined; isOn: boolean; onChange: (isOn: boolean) => void }) {
  const id = useId();
  return (
    <div className="toggle">
      <label>
        <span>{label}</span>
        <input type="checkbox" role="switch" checked={isOn} aria-describedby={about ? id : undefined} onChange={({ target }) => onChange(target.checked)} />
      </label>
      {about && <p id={id}>{about}</p>}
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="group">
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}

function Sensitivity({ value }: { value: number }) {
  const id = useId();
  return (
    <>
      <label className="slider">
        <span>{words.sensitivity}</span>
        <input
          type="range"
          min={SENSITIVITY.least}
          max={SENSITIVITY.most}
          step={SENSITIVITY.step}
          value={value}
          aria-valuetext={words.percent(value)}
          aria-describedby={id}
          onChange={({ target }) => change({ sensitivity: toSensitivity(Number(target.value)) })}
        />
        <strong aria-hidden="true">{words.percent(value)}</strong>
      </label>
      <p id={id}>{words.aboutSensitivity}</p>
      <TrySteering sensitivity={value} />
    </>
  );
}

function MotionSelect({ motion }: { motion: MotionChoice }) {
  const isReduced = useDeviceStillness();
  const id = useId();
  return (
    <>
      <label className="setting">
        {words.motion}
        <select value={motion} aria-describedby={id} onChange={({ target }) => change({ motion: target.value as MotionChoice })}>
          {MOTION_CHOICES.map((each) => (
            <option key={each} value={each}>
              {each === 'device' ? words.motions.device(isReduced) : words.motions[each]}
            </option>
          ))}
        </select>
      </label>
      <p id={id}>{words.aboutMotion}</p>
    </>
  );
}

/** Every setting, on the settings screen and while a Level is paused. `relaxedNote` says when Relaxed Mode starts to apply. */
export function SettingsPanel({ relaxedNote }: { relaxedNote?: string | null }) {
  const { sound, music, haptics, sensitivity, leftHanded, relaxed, motion, shortcuts } = useSettings();
  return (
    <div className="settings">
      <Group title={words.play}>
        <Toggle label={words.relaxed} about={words.aboutRelaxed} isOn={relaxed} onChange={(isOn) => change({ relaxed: isOn })} />
        {/* It is always there, because screen readers announce only what changes in it. */}
        <div role="status">{relaxedNote && <p className="note">{relaxedNote}</p>}</div>
      </Group>
      <Group title={words.steering}>
        <Sensitivity value={sensitivity} />
        <Toggle label={words.leftHanded} about={words.aboutLeftHanded} isOn={leftHanded} onChange={(isOn) => change({ leftHanded: isOn })} />
        <Toggle label={words.shortcuts} about={words.aboutShortcuts} isOn={shortcuts} onChange={(isOn) => change({ shortcuts: isOn })} />
      </Group>
      <Group title={words.hearing}>
        <Toggle label={words.sound} isOn={sound} onChange={(isOn) => change({ sound: isOn })} />
        <Toggle label={words.music} about={words.aboutMusic} isOn={music} onChange={(isOn) => change({ music: isOn })} />
        <Toggle
          label={words.haptics}
          about={canVibrate() ? words.aboutHaptics : words.noHaptics}
          isOn={haptics}
          onChange={(isOn) => {
            change({ haptics: isOn });
            vibrate(SAMPLE);
          }}
        />
      </Group>
      <Group title={words.picture}>
        <MotionSelect motion={motion} />
        <QualitySelect />
      </Group>
    </div>
  );
}
