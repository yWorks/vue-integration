import { type Component, type MaybeRefOrGetter, toValue } from 'vue'
import { type VueContentMount, type YFilesContext } from './context'

/** A mounted Vue tree and its lifecycle handle. */
export type MountedContent = {
  /** DOM element containing the mounted component. */
  readonly element: HTMLElement
  /** Removes the mounted content.
   * @remarks
   * Safe to call more than once. */
  dispose(): void
}

/**
 * Function that mounts Vue content until its handle or graph owner is disposed.
 *
 * @remarks
 * The component's props may be a plain object, Vue ref, or getter. Reactive prop sources are
 * read again when the graph's content host updates.
 *
 * @typeParam TProps - Props accepted by the component.
 * @param component - Vue component to mount.
 * @param props - Component props or a reactive source of props.
 * @returns A handle for accessing and disposing the mounted content.
 */
export type MountContent = <TProps extends Record<string, any>>(
  /** Vue component to mount. */
  component: Component<TProps>,
  /** Component props or a reactive source of props. */
  props: MaybeRefOrGetter<TProps>,
) => MountedContent

/** Mounts Vue content for the lifetime of its graph owner. */
export function mountContent<TProps extends Record<string, any>>(
  context: YFilesContext,
  component: Component<TProps>,
  props: MaybeRefOrGetter<TProps>,
): MountedContent {
  const scopeSignal = context.scopeController.signal
  if (scopeSignal.aborted) {
    throw new Error('Vue content cannot be mounted after its graph owner is disposed.')
  }

  const target = context.graphComponent.value.htmlElement.ownerDocument.createElement('div')
  target.className = 'yfiles-vue-content'
  const contentMount: VueContentMount = {
    id: Symbol('vue-content'),
    target,
    component,
    getProps: () => toValue(props),
  }
  let disposed = false
  const onScopeAborted = (): void => handle.dispose()

  const dispose = (): void => {
    if (disposed) {
      return
    }
    disposed = true
    scopeSignal.removeEventListener('abort', onScopeAborted)
    context.mountedContents.value = context.mountedContents.value.filter(
      (mountedContent) => mountedContent !== contentMount,
    )
    target.remove()
  }

  const handle: MountedContent = { element: target, dispose }

  scopeSignal.addEventListener('abort', onScopeAborted, { once: true })
  context.mountedContents.value = [...context.mountedContents.value, contentMount]
  return handle
}
