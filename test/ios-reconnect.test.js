import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { startIphone } from '../src/ios.js'

test('iOS display mounts a missing developer image once on the selected USB device',
  { skip: process.platform === 'win32' }, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mobile-display-'))
    const binary = join(directory, 'pymobiledevice3')
    const log = join(directory, 'calls')
    const connect = serial => startIphone({ serial, version: '27.2', usb: true },
      { pymobiledevice3Path: binary }, AbortSignal.timeout(10000))
    let preview
    try {
      await writeFile(binary, `#!${process.execPath}
const fs = require('node:fs')
const args = process.argv.slice(2)
const log = ${JSON.stringify(log)}
if (args[0] === 'mounter') {
  fs.appendFileSync(log, args.join(' ') + '\\n')
} else {
  const serial = args[args.indexOf('--udid') + 1]
  fs.appendFileSync(log, serial + '\\n')
  if (serial === 'phone-a' && fs.readFileSync(log, 'utf8').includes('--udid=phone-a')) {
    require('node:http').createServer((req, res) => res.end()).listen(Number(args[args.indexOf('--http-port') + 1]), '127.0.0.1')
  } else {
    console.error('The device does not offer the com.apple.coredevice.displayservice service, which its DeveloperDiskImage provides, and none is mounted.')
    process.exitCode = 1
  }
}
`, { mode: 0o700 })
      preview = await connect('phone-a')
      assert.equal(preview.mode, 'coredevice')
      await assert.rejects(connect('phone-b'), /准备 iPhone/)
      assert.deepEqual((await readFile(log, 'utf8')).trim().split('\n'), [
        'phone-a', 'mounter auto-mount --udid=phone-a', 'phone-a',
        'phone-b', 'mounter auto-mount --udid=phone-b', 'phone-b',
      ])
    } finally {
      await preview?.close()
      await rm(directory, { recursive: true, force: true })
    }
  })
