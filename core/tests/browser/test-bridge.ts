declare global {
  interface Window {
    __vueTestBridge: Record<string, any>
  }
}

export {}
