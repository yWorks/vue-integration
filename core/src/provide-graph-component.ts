import { GraphComponent } from '@yfiles/yfiles'
import { provide, shallowRef } from 'vue'
import { type YFilesContext, yFilesContextKey } from './context'

export function provideGraphComponent(): YFilesContext {
  const graphComponent = shallowRef(new GraphComponent())
  const scopeController = new AbortController()
  const attachmentSignal = shallowRef<AbortSignal | undefined>()

  graphComponent.value.htmlElement.style.width = '100%'
  graphComponent.value.htmlElement.style.height = '100%'

  const context: YFilesContext = {
    graphComponent,
    scopeController,
    readyEmitted: false,
    attachmentSignal,
    attachmentHost: undefined,
    attachmentController: undefined,
    mountedContents: shallowRef([]),
  }
  provide(yFilesContextKey, context)
  return context
}

/** Attaches the graph and invokes the callback before notifying attached consumers. */
export function attachGraphComponent(
  context: YFilesContext,
  host: HTMLElement,
  beforeAttachmentReady?: (signal: AbortSignal) => void,
): AbortSignal {
  if (context.scopeController.signal.aborted) {
    throw new Error('Cannot attach a disposed GraphComponent.')
  }

  if (context.attachmentHost) {
    if (context.attachmentHost !== host) {
      throw new Error('Only one GraphView can be attached to a GraphComponent at a time.')
    }
    const currentSignal = context.attachmentSignal.value
    if (!currentSignal || currentSignal.aborted) {
      throw new Error('The current GraphComponent attachment is being detached.')
    }
    beforeAttachmentReady?.(currentSignal)
    return currentSignal
  }

  const controller = new AbortController()
  try {
    host.prepend(context.graphComponent.value.htmlElement)
    context.attachmentHost = host
    context.attachmentController = controller
    beforeAttachmentReady?.(controller.signal)
    context.attachmentSignal.value = controller.signal
  } catch (error) {
    try {
      if (context.attachmentHost === host) {
        detachGraphComponent(context, host)
      } else {
        controller.abort()
        context.graphComponent.value.htmlElement.remove()
      }
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], 'GraphComponent attachment failed.')
    }
    throw error
  }
  return controller.signal
}

/** Detaches the graph component if this host owns the active attachment. */
export function detachGraphComponent(context: YFilesContext, host: HTMLElement): void {
  if (context.attachmentHost !== host) {
    return
  }

  const controller = context.attachmentController
  try {
    controller?.abort()
  } finally {
    try {
      context.attachmentSignal.value = undefined
    } finally {
      context.attachmentHost = undefined
      context.attachmentController = undefined
      context.graphComponent.value.htmlElement.remove()
    }
  }
}

/** Disposes the graph owner and any active view attachment. */
export function disposeGraphComponent(context: YFilesContext): void {
  if (context.scopeController.signal.aborted) {
    return
  }

  try {
    if (context.attachmentHost) {
      detachGraphComponent(context, context.attachmentHost)
    }
  } finally {
    try {
      context.scopeController.abort()
    } finally {
      context.graphComponent.value.cleanUp()
    }
  }
}
