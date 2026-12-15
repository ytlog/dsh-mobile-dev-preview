// Retain a live iOS transport across quick tab switches. Never extend the
// deadline when multiple visibility events fire for one background transition.
export function previewGrace(expire, delay = 10000) {
  let timer, deadline
  function cancel() {
    clearTimeout(timer)
    timer = undefined
  }
  function release() {
    cancel()
    expire()
  }
  return {
    hide() {
      if (timer !== undefined) return
      deadline = Date.now() + delay
      timer = setTimeout(release, delay)
    },
    show() {
      // Browser timers can be frozen in a background tab.
      if (timer !== undefined && Date.now() >= deadline) release()
      else cancel()
    },
    cancel,
  }
}
