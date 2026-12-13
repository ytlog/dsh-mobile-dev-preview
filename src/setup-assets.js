// Published release archives and their SHA-256 digests from PyPI and GitHub.
const UV_VERSION = '0.11.0'
const FFMPEG_WHEEL_VERSION = '0.8.2'
const GO_IOS_VERSION = '1.3.2'
const AXE_VERSION = '2.2.0'

function wheel(filename, path, sha256, binary) {
  return { url: `https://files.pythonhosted.org/packages/${path}/${filename}.whl`, sha256, binary }
}

function uv(tag, path, sha256) {
  return wheel(`uv-${UV_VERSION}-py3-none-${tag}`, path, sha256,
    `uv-${UV_VERSION}.data/scripts/uv${tag.startsWith('win') ? '.exe' : ''}`)
}

function ffmpeg(tag, path, sha256) {
  return wheel(`imageio_ffmpeg-${FFMPEG_WHEEL_VERSION}-py3-none-${tag}`, path, sha256, 'imageio_ffmpeg/binaries')
}

function goIos(platform, sha256, binary) {
  return { url: `https://github.com/danielpaulus/go-ios/releases/download/v${GO_IOS_VERSION}/go-ios-${platform}.zip`, sha256, binary }
}

const macGoIos = goIos('mac', '100f225bfdd039081bcbdaf45029df3e67032673f3e0ca1fa3c050898c230c57', 'ios')
const winGoIos = goIos('win', '939c6bcaafed183a92afb9f79cc11b1f935fa6389bfc94d3902e3f52c4dff3fe', 'ios.exe')
const linuxGoIosX64 = goIos('linux', 'a55fdb4c507391c0548252e01d1deb6ae3c7fd99cfbce842c6f80569cc125604', 'ios-amd64')
const linuxGoIosArm64 = goIos('linux', 'a55fdb4c507391c0548252e01d1deb6ae3c7fd99cfbce842c6f80569cc125604', 'ios-arm64')
const macAxe = {
  url: `https://github.com/cameroncooke/AXe/releases/download/v${AXE_VERSION}/AXe-macOS-v${AXE_VERSION}-universal.tar.gz`,
  sha256: '456772eeec29cc3a4bcdf7f8fa46dfea39aa5e21350feea027e7e7c2f1c76922',
  binary: 'axe',
  format: 'tar.gz',
}

export const setupAssets = {
  'darwin-arm64': {
    uv: uv('macosx_11_0_arm64', 'd9/1c/6ddd0febcea06cf23e59d9bff90d07025ecfd600238807f41ed2bdafd159',
      '4b0ebbd7ae019ea9fc4bff6a07d0c1e1d6784d1842bbdcb941982d30e2391972'),
    ffmpeg: ffmpeg('macosx_12_0_arm64', 'dc/4d/6dd3d55215c69761ffcdd5042ac761cc8b70f2777f363e0e7850336523d0',
      '113f7c0b6ea4bbc67005ddb0d8b63ed27a35b01c13c79ea9c459442f627aa4f3'),
    goIos: macGoIos,
    axe: macAxe,
  },
  'darwin-x64': {
    uv: uv('macosx_10_12_x86_64', '49/d3/e8c91242e5bf2c10e8da8ad4568bc41741f497ba6ae7ebfa3f931ef56171',
      '130f5dd799e8f50ab5c1cdc51b044bb990330d99807c406d37f0b09b3fdf85fe'),
    ffmpeg: ffmpeg('macosx_10_13_x86_64', '9a/ba/3fec33193ac1ac28eb1a096d753955fa1db6cb09affc9eb935f3f6abbb2f',
      'f9cbd6416cf0238f0e94167d91b3326b22d4588eeae1fd788c2e7cac9fc0c7c5'),
    goIos: macGoIos,
    axe: macAxe,
  },
  'win32-x64': {
    uv: uv('win_amd64', '8b/86/5449b6cd7530d1f61a77fde6186f438f8a5291cb063a8baa3b4addaa24b9',
      '7e16194cf933c9803478f83fb140cefe76cd37fc0d9918d922f6f6fbc6ca7297'),
    ffmpeg: ffmpeg('win_amd64', 'd9/07/73b19acba7237928a8199c5526d9370b842bf51db457c4cbe835d7d2b9cd',
      'c5d528e1daa9c17c71d7a600c31e1a0983ca739a20dd014159b2b7431b0b1ea7'),
    goIos: winGoIos,
  },
  'win32-arm64': {
    uv: uv('win_arm64', '04/5b/b93ef560e7b69854a83610e7285ebc681bb385dd321e6f6d359bef5db4c0',
      '1960ae9c73d782a73b82e28e5f735b269743d18a467b3f14ec35b614435a2aef'),
    ffmpeg: ffmpeg('win_arm64', '7f/d3/577da0f5ad1f7baec1e7c2052bf6a837de4799b634754a36374348da0184',
      'bfff5584740caa1e84375f53d3e7dc2dd12051d5c56e3bc3611c76c6e2300c76'),
  },
  'linux-x64': {
    uv: uv('manylinux_2_17_x86_64.manylinux2014_x86_64', '36/fa/086616d98b0b8a2cc5e7b49c389118a8196027a79a5a501f5e738f718f59',
      '30a08ee4291580784a5e276a1cbec8830994dba2ed5c94d878cce8b2121367cf'),
    ffmpeg: ffmpeg('manylinux_2_28_x86_64', '5d/14/3b70aad546d18016d41ab45f41046ea0ab857a9b353fdf12f3f07a7a6f15',
      '4749aa8d7c46c0c194373e97d0dba0b8cee66cd1c4fcea84a91ac37d46f79dc1'),
    goIos: linuxGoIosX64,
  },
  'linux-arm64': {
    uv: uv('manylinux_2_28_aarch64', 'cc/e5/628d21734684c3413ae484229815c04dc9c5639b71b53c308e4e7faec225',
      'fb45be97641214df78647443e8fa0236deeef4c7995f2e3df55879b0bc42d71d'),
    ffmpeg: ffmpeg('manylinux_2_28_aarch64', '1f/bb/215ed2738b3bc7ecfd2021d6017fcecfdd596615ff2ee4316e04ddd34868',
      'adc2265a001ea60b92b11898c01e47a4d1f3ff8443d7d5992c8e907dbfe8da92'),
    goIos: linuxGoIosArm64,
  },
}
