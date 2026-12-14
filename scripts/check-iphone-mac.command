#!/bin/zsh -f
# No installs, config changes, device enumeration or credential output.
emulate -L zsh
print "macOS $(/usr/bin/sw_vers -productVersion) · $(/usr/bin/uname -m)"
root=${DSH_MOBILE_TOOLS_DIR:-${DSH_HOME:-$HOME/.dsh}/mobile-dev-preview/tools}
for tool in uv "$HOME/.local/bin/uv" "$root/uv"; do
  if command -v "$tool" >/dev/null 2>&1; then
    "$tool" --version 2>/dev/null | cut -d' ' -f1-2
    break
  fi
done
if ! command -v "$tool" >/dev/null 2>&1; then print 'uv 未找到'; fi
checked=no
for py in python3 /opt/homebrew/bin/python3 /usr/local/bin/python3; do
  command -v "$py" >/dev/null 2>&1 || continue
  if [[ $(command -v "$py") == /usr/bin/python3 ]]; then
    /usr/bin/xcode-select -p >/dev/null 2>&1 || continue
  fi
  checked=yes
  "$py" -I -B -c 'import sys,ssl,ensurepip,venv; print("Python",sys.version.split()[0],ssl.OPENSSL_VERSION)' 2>/dev/null || print 'Python 缺少 SSL 或 venv 支持'
  break
done
[[ $checked == yes ]] || print "未找到可检查的 Python 3"
marker="$root/pymobiledevice3-11.75.0.txt"
if [[ -r "$marker" ]]; then
  folder=$(<"$marker")
  if [[ "$folder" =~ '^pmd3-[a-zA-Z0-9_-]+$' ]]; then
    version=$("$root/$folder/bin/python" -I -B -m pymobiledevice3 version 2>/dev/null)
    if [[ "$version" == 11.75.0 ]]; then print '插件工具 11.75.0 正常'; else print '插件工具版本验证失败'; fi
  fi
else
  print '未找到插件管理的 11.75.0 环境'
fi
wheel=d9/1c/6ddd0febcea06cf23e59d9bff90d07025ecfd600238807f41ed2bdafd159/uv-0.11.0-py3-none-macosx_11_0_arm64.whl
[[ $(uname -m) == x86_64 ]] && wheel=49/d3/e8c91242e5bf2c10e8da8ad4568bc41741f497ba6ae7ebfa3f931ef56171/uv-0.11.0-py3-none-macosx_10_12_x86_64.whl
for url in https://pypi.org/simple/pymobiledevice3/ "https://files.pythonhosted.org/packages/$wheel" https://github.com/astral-sh/python-build-standalone/releases/latest; do
  code=$(/usr/bin/curl -q -sIL --max-time 12 --connect-timeout 5 -o /dev/null -w '%{http_code}' "$url")
  result=$?
  print "${${url#https://}%%/*}  HTTP $code  curl $result"
done
print 'curl 0 表示请求完成，6 表示域名解析失败，28 表示超时，60 表示证书验证失败。'
