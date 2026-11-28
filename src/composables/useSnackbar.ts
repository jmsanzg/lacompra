import { reactive } from 'vue'

interface SnackbarOptions {
  message: string
  actionLabel?: string
  onAction?: () => void
  icon?: string
  duration?: number
}

interface SnackbarState {
  open: boolean
  message: string
  actionLabel: string
  icon: string
  duration: number
  animationKey: number
}

const snackbar = reactive<SnackbarState>({
  open: false,
  message: '',
  actionLabel: '',
  icon: '',
  duration: 3200,
  animationKey: 0
})

let timer: ReturnType<typeof setTimeout> | undefined
let action: (() => void) | undefined

function hide() {
  snackbar.open = false
  action = undefined
  if (timer) {
    clearTimeout(timer)
    timer = undefined
  }
}

function show(options: SnackbarOptions) {
  if (timer) clearTimeout(timer)

  snackbar.message = options.message
  snackbar.actionLabel = options.actionLabel ?? ''
  snackbar.icon = options.icon ?? 'i-lucide-circle-check'
  snackbar.duration = options.duration ?? 3200
  snackbar.animationKey += 1
  snackbar.open = true
  action = options.onAction

  timer = setTimeout(() => {
    snackbar.open = false
    action = undefined
    timer = undefined
  }, snackbar.duration)
}

function runAction() {
  const callback = action
  hide()
  callback?.()
}

export function useSnackbar() {
  return {
    snackbar,
    show,
    hide,
    runAction
  }
}
