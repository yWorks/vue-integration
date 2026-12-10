import type { GraphComponent } from '@yfiles/yfiles'
import type { Component, InjectionKey, ShallowRef } from 'vue'

export type VueContentMount = {
  readonly id: symbol
  readonly target: HTMLElement
  readonly component: Component
  readonly getProps: () => Record<string, any>
}

/** Reactive context shared by yFiles Vue components and composables. */
export type YFilesContext = {
  graphComponent: ShallowRef<GraphComponent>
  scopeController: AbortController
  /** Whether the graph owner's one-time `ready` event has been emitted. */
  readyEmitted: boolean
  attachmentSignal: ShallowRef<AbortSignal | undefined>
  attachmentHost: HTMLElement | undefined
  attachmentController: AbortController | undefined
  mountedContents: ShallowRef<readonly VueContentMount[]>
}

export const yFilesContextKey: InjectionKey<YFilesContext> = Symbol('yfiles-context')
