import React, { useState } from 'react'
import { Button, StateDot } from '@deepseek-ai/dsh-client-ui-primitives'
import { CloseIcon } from './icons.jsx'
import { defaultT, displayDeviceName, localizeMessage } from './locales.js'

const LINKS = {
  adb: 'https://developer.android.com/tools/releases/platform-tools',
  scrcpy: 'https://github.com/Genymobile/scrcpy/releases/tag/v5.0.1',
  drivers: 'https://developer.android.com/studio/run/oem-usb',
  ios: 'https://doronz88.github.io/pymobiledevice3/latest/',
  goIos: 'https://github.com/danielpaulus/go-ios/releases',
  ffmpeg: 'https://ffmpeg.org/download.html',
  axe: 'https://github.com/cameroncooke/AXe/releases/tag/v2.2.0',
  harmony: 'https://developer.huawei.com/consumer/cn/download/',
}

const actionProgress = {
  android: 'setup.installingAndroid',
  ios: 'setup.installingIos',
  goIos: 'setup.installingGoIos',
  ffmpeg: 'setup.installingFfmpeg',
  axe: 'setup.installingAxe',
  mount: 'setup.preparingIphone',
  androidDrivers: 'setup.openingPage',
  appleDevices: 'setup.openingPage',
}

function Guide({ name, children }) {
  return <a href={LINKS[name]} target="_blank" rel="noreferrer">{children}</a>
}

function Requirement({ name, status, action, t }) {
  const ready = status === 'managed' || status === 'existing'
  const idle = status === 'optional' || status === 'pending'
  return <li><span>{name}</span><span className="mdp-setup-state">
    <StateDot size={6} state={ready ? 'done' : idle ? 'idle' : 'warning'} />
    {t('setup.status.' + status)}
    {action}
  </span></li>
}

function harmonyDeviceSummary(harmony, t) {
  const target = harmony?.target
  if (!target) return ''
  const device = [
    target.model || target.serial,
    target.apiVersion ? 'API ' + target.apiVersion : target.osVersion,
  ].filter(Boolean).join(' · ')
  const parts = [t('setup.harmonyDetected', { device })]
  if (harmony.details?.filesRoot) {
    parts.push(t('setup.harmonyFilesPath', { path: harmony.details.filesRoot }))
  }
  return parts.join(' · ')
}

function simulatorDeviceLabel(target, details, t) {
  if (!target) return ''
  const name = displayDeviceName({ ...target, simulator: true }, t)
  const points = details?.points
  const resolution = points ? `${points.width}×${points.height} pt${points.scale ? ' @' + points.scale + 'x' : ''}` : ''
  return [name, target.version ? 'iOS ' + target.version : '', resolution].filter(Boolean).join(' · ')
}

export function SetupPanel({ report, checking, running, error, notice, onCheck, onAction, onClose,
  initialTab, androidReady, phones, selectedId, t = defaultT }) {
  const [kind, setKind] = useState(initialTab)
  const [phoneChoice, setPhoneChoice] = useState('')
  const [harmonyChoice, setHarmonyChoice] = useState('')
  const [simulatorChoice, setSimulatorChoice] = useState('')
  const android = kind === 'android'
  const ios = kind === 'ios'
  const simulator = kind === 'simulator'
  const harmony = kind === 'harmony'
  const windows = report?.platform === 'win32'
  const job = running || report?.installing
  const busy = checking || !!job
  const phone = phones.find(entry => entry.id === phoneChoice) ||
    phones.find(entry => entry.id === selectedId) || (phones.length === 1 ? phones[0] : undefined)
  const simulatorReport = report?.simulator
  const simulatorTargets = simulatorReport?.targets || []
  const selectedSimulator = simulatorTargets.find(entry => entry.serial === simulatorChoice)?.serial
    || simulatorReport?.target?.serial || ''
  const harmonyReport = report?.harmony
  const harmonyTargets = harmonyReport?.targets || []
  const selectedHarmony = harmonyTargets.find(entry => entry.serial === harmonyChoice)?.serial
    || harmonyReport?.target?.serial || ''

  function installOption(action, available, status) {
    if (available) return <Button size="sm" disabled={busy} onClick={() => onAction(action)}>
      {t(action === 'goIos' ? 'setup.installGoIos' : action === 'axe' ? 'setup.installAxe' : 'setup.installFfmpeg')}
    </Button>
    if (status === 'optional' || status === 'outdated') return <Guide name={action}>{t('setup.download')}</Guide>
  }

  function recheck({ harmonyTarget = selectedHarmony, simulatorTarget = selectedSimulator } = {}) {
    const options = {}
    if (harmonyTarget) options.harmonyTarget = harmonyTarget
    if (simulatorTarget) options.simulatorTarget = simulatorTarget
    onCheck(Object.keys(options).length ? options : undefined)
  }

  return <section className="mdp-setup" aria-label={t('setup.title')}>
    <div className="mdp-setup-header">
      <h3>{t('setup.title')}</h3>
      <Button size="sm" variant="ghost" disabled={busy} onClick={() => recheck()}>{t('setup.recheck')}</Button>
      <Button size="sm" className="mdp-icon-button" aria-label={t('setup.close')}
        icon={<CloseIcon size={14} />} onClick={onClose} />
    </div>
    <div className="mdp-setup-tabs" role="group" aria-label={t('setup.platformAria')}>
      <Button size="sm" aria-pressed={android} onClick={() => setKind('android')}>Android</Button>
      <Button size="sm" aria-pressed={ios} onClick={() => setKind('ios')}>iPhone</Button>
      {(!report || simulatorReport) && <Button size="sm" aria-pressed={simulator} onClick={() => setKind('simulator')}>
        {t('setup.simulatorTab')}
      </Button>}
      <Button size="sm" aria-pressed={harmony} onClick={() => setKind('harmony')}>{t('setup.harmonyTab')}</Button>
    </div>
    {job && <p className="mdp-setup-progress" role="status"><StateDot state="ongoing" size={12} />
      {t(actionProgress[job] || 'setup.checking')}
    </p>}
    {error && <p className="mdp-setup-error" role="alert">{localizeMessage(error, t)}</p>}
    {notice && ios && <p className="mdp-setup-progress" role="status"><StateDot state="done" size={8} />{notice}</p>}
    {!report ? !error && <p className="mdp-status" role="status">{t('setup.checking')}</p> : android ? <>
      <ul className="mdp-setup-checks">
        <Requirement name="Android SDK Platform-Tools" status={report.android.adb} t={t}
          action={!report.android.canInstall && report.android.adb === 'missing' ? <Guide name="adb">{t('setup.download')}</Guide> : null} />
        <Requirement name={t('setup.scrcpyServer')} status={report.android.scrcpy} t={t}
          action={!report.android.canInstall && report.android.scrcpy === 'missing' ? <Guide name="scrcpy">{t('setup.download')}</Guide> : null} />
      </ul>
      <div className="mdp-setup-actions">
        {report.android.canInstall && <Button size="sm" variant="primary" disabled={busy} onClick={() => onAction('android')}>
          {t('setup.installAndroid')}
        </Button>}
        {windows && !androidReady && <Button size="sm" disabled={busy} onClick={() => onAction('androidDrivers')}>
          {t('setup.openDrivers')}
        </Button>}
      </div>
      {!androidReady && <p className="mdp-status">{t('setup.androidUsb')}</p>}
      {windows && !androidReady && <Guide name="drivers">{t('setup.oemDrivers')}</Guide>}
    </> : ios ? <>
      <ul className="mdp-setup-checks">
        <Requirement name={t('setup.iosTools')} status={report.ios.tool} t={t}
          action={!report.ios.canInstall && report.ios.tool !== 'managed' && report.ios.tool !== 'existing'
            ? <Guide name="ios">{t('setup.download')}</Guide> : null} />
      </ul>
      <div className="mdp-setup-actions">
        {report.ios.canInstall && <Button size="sm" variant="primary" disabled={busy} onClick={() => onAction('ios')}>
          {t('setup.installIos')}
        </Button>}
        {report.ios.canMount && <>
          {phones.length > 1 && <select aria-label={t('setup.chooseIphone')} value={phone?.id || ''}
            disabled={busy} onChange={event => setPhoneChoice(event.target.value)}>
            <option value="" disabled>{t('setup.chooseIphone')}</option>
            {phones.map(entry => <option value={entry.id} key={entry.id}>
              {displayDeviceName(entry, t)} · {entry.serial.slice(-6)}
            </option>)}
          </select>}
          <Button size="sm" variant="primary" disabled={busy || !phone} onClick={() => onAction('mount', phone.id)}>
            {t('setup.prepareIphone')}
          </Button>
        </>}
        {windows && phones.length === 0 && <Button size="sm" disabled={busy} onClick={() => onAction('appleDevices')}>
          {t('setup.openAppleDevices')}
        </Button>}
      </div>
      {!notice && <p className="mdp-status">{t(phones.length ? 'setup.iosDeveloperMode' : 'setup.iosUsb')}</p>}
      <ul className="mdp-setup-checks">
        <Requirement name={t('setup.goIos')} status={report.ios.goIos} t={t}
          action={installOption('goIos', report.ios.canInstallGoIos, report.ios.goIos)} />
        <Requirement name={t('setup.ffmpeg')} status={report.ios.ffmpeg} t={t}
          action={installOption('ffmpeg', report.ios.canInstallFfmpeg, report.ios.ffmpeg)} />
      </ul>
    </> : simulator && simulatorReport ? <>
      {(simulatorTargets.length > 1 || simulatorReport.canInstallAxe) && <div className="mdp-setup-actions">
        {simulatorTargets.length > 1 && <select aria-label={t('setup.chooseSimulator')} value={selectedSimulator}
          disabled={busy} onChange={event => {
            const next = event.target.value
            setSimulatorChoice(next)
            recheck({ simulatorTarget: next })
          }}>
          {simulatorTargets.map(entry => <option value={entry.serial} key={entry.serial}>
            {displayDeviceName({ ...entry, simulator: true }, t)}{entry.version ? ' · iOS ' + entry.version : ''}
          </option>)}
        </select>}
        {simulatorReport.canInstallAxe && <Button size="sm" variant="primary" disabled={busy} onClick={() => onAction('axe')}>
          {t('setup.installAxe')}
        </Button>}
      </div>}
      <ul className="mdp-setup-checks">
        <Requirement name={t('setup.simulatorSimctl')} status={simulatorReport.simctl} t={t} />
        <Requirement name={t('setup.simulatorDevice')} status={simulatorReport.device} t={t} />
        {simulatorReport.stream && <Requirement name={t('setup.simulatorStream')} status={simulatorReport.stream} t={t} />}
        <Requirement
          name={simulatorReport.axeVersion ? `${t('setup.simulatorAxe')} (${simulatorReport.axeVersion})` : t('setup.simulatorAxe')}
          status={simulatorReport.axe} t={t}
          action={!simulatorReport.canInstallAxe && simulatorReport.axe === 'optional' ? <Guide name="axe">{t('setup.download')}</Guide> : null} />
        <Requirement name={t('setup.simulatorSnapshot')} status={simulatorReport.capabilities.snapshot} t={t} />
        <Requirement name={t('setup.simulatorInput')} status={simulatorReport.capabilities.input} t={t} />
        <Requirement name={t('setup.simulatorLayout')} status={simulatorReport.capabilities.layout} t={t} />
        <Requirement name={t('setup.simulatorFiles')} status={simulatorReport.capabilities.files} t={t} />
      </ul>
      <p className="mdp-status">
        {simulatorReport.simctl === 'missing' ? t('setup.simulatorMissingSimctl')
          : simulatorReport.device === 'pending' ? t('setup.simulatorBootHint')
          : simulatorReport.axe === 'optional'
            ? t(simulatorReport.capabilities.input === 'existing' ? 'setup.simulatorNative' : 'setup.simulatorInstallAxeHint', { device: simulatorDeviceLabel(simulatorReport.target, simulatorReport.details, t) })
          : t('setup.simulatorDetected', { device: simulatorDeviceLabel(simulatorReport.target, simulatorReport.details, t) })}
      </p>
    </> : harmony && harmonyReport ? <>
      {harmonyTargets.length > 1 && <div className="mdp-setup-actions">
        <select aria-label={t('setup.chooseHarmony')} value={selectedHarmony}
          disabled={busy} onChange={event => {
            const next = event.target.value
            setHarmonyChoice(next)
            recheck({ harmonyTarget: next })
          }}>
          {harmonyTargets.map(entry => <option value={entry.serial} key={entry.serial}>
            {entry.serial}{entry.transport ? ' · ' + entry.transport.toUpperCase() : ''}
          </option>)}
        </select>
      </div>}
      <ul className="mdp-setup-checks">
        <Requirement
          name={harmonyReport.version ? `${t('setup.harmonyHdc')} (${harmonyReport.version})` : t('setup.harmonyHdc')}
          status={harmonyReport.hdc} t={t}
          action={harmonyReport.hdc === 'missing' ? <Guide name="harmony">{t('setup.download')}</Guide> : null} />
        <Requirement name={t('setup.harmonyDevice')} status={harmonyReport.device} t={t} />
        <Requirement
          name={harmonyReport.details?.snapshotMethod
            ? t('setup.harmonySnapshotMethod', { method: harmonyReport.details.snapshotMethod })
            : t('setup.harmonySnapshot')}
          status={harmonyReport.capabilities.snapshot} t={t} />
        <Requirement name={t('setup.harmonyUiInput')} status={harmonyReport.capabilities.uiInput} t={t} />
        <Requirement name={t('setup.harmonyDumpLayout')} status={harmonyReport.capabilities.dumpLayout} t={t} />
        <Requirement name={t('setup.harmonyFiles')} status={harmonyReport.capabilities.files} t={t} />
        {harmonyReport.stream && <Requirement name={t('setup.harmonyStream')} status={harmonyReport.stream} t={t} />}
        <Requirement name={t('setup.harmonyFport')} status={harmonyReport.fport} t={t} />
      </ul>
      <p className="mdp-status">
        {harmonyReport.hdc === 'missing' ? t('setup.harmonyMissingHdc')
          : harmonyReport.device === 'unauthorized' ? t('setup.harmonyUnauthorized')
          : harmonyReport.device === 'offline' ? t('setup.harmonyOffline')
          : harmonyReport.device === 'pending' ? t('setup.harmonyConnectDevice')
          : harmonyDeviceSummary(harmonyReport, t)}
      </p>
    </> : null}
  </section>
}
