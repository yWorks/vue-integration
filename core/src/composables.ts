import type { GraphComponent } from '@yfiles/yfiles'
import { type Component, inject, type MaybeRefOrGetter, watch } from 'vue'
import { yFilesContextKey } from './context'
import {
  mountContent as createMountedContent,
  type MountContent,
  type MountedContent,
} from './vue-content'

/**
 * Runs a callback when the graph component is attached.
 *
 * @remarks
 * The callback runs immediately if a view is already attached and again for every later attachment.
 * Its {@link AbortSignal} is aborted when that attachment ends. A returned cleanup runs on detachment;
 * registering from {@link useGraphComponent} scopes the watcher to the calling component's setup scope.
 *
 * @param callback Callback to run when the graph component is attached. Can return cleanup to run when the graph component is detached.
 */
export type OnGraphComponentAttached = (
  callback: (
    /** Aborted when the current graph host detaches. */
    signal: AbortSignal,
  ) => (() => void) | void,
) => void

/**
 * The return value of {@link useGraphComponent}.
 */
export type GraphComponentContext = {
  /** The graph component associated with the nearest graph context. */
  graphComponent: GraphComponent
  /**
   * Registers work for each host attachment and passes its attachment signal to the callback.
   * @remarks
   * The callback runs immediately for an active attachment and again after a later reattachment.
   * Return cleanup to run when that attachment detaches.
   */
  onGraphComponentAttached: OnGraphComponentAttached
  /** Mounts Vue content for the lifetime of the graph owner. */
  mountContent: MountContent
}

/**
 * Returns the graph component and lifecycle helpers from the nearest {@link GraphView} or
 * {@link GraphComponentProvider} context.
 *
 * @remarks
 * Call during component setup. {@link onGraphComponentAttached} is for
 * attachment-scoped work, while `mountContent` lasts for the graph owner's lifetime unless its
 * handle is disposed. Throws if no graph context is available.
 */
export function useGraphComponent(): GraphComponentContext {
  const context = inject(yFilesContextKey)
  if (!context) {
    throw new Error('useGraphComponent must be used inside a GraphComponentProvider')
  }
  const graphContext = context

  const onGraphComponentAttached = (
    callback: (signal: AbortSignal) => (() => void) | void,
  ): void => {
    watch(
      graphContext.attachmentSignal,
      (signal, _previousSignal, onCleanup): void => {
        if (!signal || signal.aborted || graphContext.scopeController.signal.aborted) {
          return
        }

        const cleanup = callback(signal)
        if (cleanup) {
          onCleanup(cleanup)
        }
      },
      { immediate: true, flush: 'sync' },
    )
  }

  function mount<Props extends Record<string, any>>(
    component: Component<Props>,
    props: MaybeRefOrGetter<Props>,
  ): MountedContent {
    return createMountedContent(graphContext, component, props)
  }

  return {
    graphComponent: graphContext.graphComponent.value,
    onGraphComponentAttached,
    mountContent: mount,
  }
}
