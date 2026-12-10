import {
  BaseClass,
  type Constructor,
  GeneralPath,
  HtmlVisual,
  IBoundsProvider,
  ICanvasContext,
  IHitTestable,
  IInputModeContext,
  ILassoTestable,
  ILookup,
  IMarqueeTestable,
  INode,
  INodeStyle,
  INodeStyleRenderer,
  IRenderContext,
  IShapeGeometry,
  IVisibilityTestable,
  IVisualCreator,
  Point,
  Rect,
  SvgVisual,
  type TaggedHtmlVisual,
  type TaggedSvgVisual,
} from '@yfiles/yfiles'
import {
  type App,
  type Component,
  createApp,
  h,
  type Plugin,
  type ShallowReactive,
  shallowReactive,
} from 'vue'

/**
 * Built-in props provided to a component rendered by {@link SvgComponentNodeStyle} or
 * {@link HtmlComponentNodeStyle}.
 *
 * @typeParam TTag - Type of the node's tag.
 */
export type NodeComponentProps<TTag = unknown, TCustomProps extends object = {}> = {
  /** The node represented by this visual. */
  node: INode
  /** The current zoom of the {@link @yfiles/yfiles.GraphComponent}. */
  zoom: number
  /**
   * The node's tag, passed through as-is.
   *
   * @remarks
   * If the tag object is reactive, Vue tracks its reactive properties; otherwise a new tag value is
   * supplied when yFiles updates the visual.
   */
  tag: TTag
} & TCustomProps

/**
 * Configuration for {@link SvgComponentNodeStyle} and {@link HtmlComponentNodeStyle}.
 *
 * @typeParam TTag - Type of the node's tag.
 * @typeParam TCustomProps - Additional props supplied to the Vue component.
 */
export type ComponentNodeStyleOptions<TTag = unknown, TCustomProps extends object = {}> = {
  /**
   * The component that renders the node.
   *
   * @remarks
   * It receives `node`, `zoom`, and `tag` props, as well as the additional props in `props`. Read
   * the node's dimensions from `node.layout`. In SVG mode, the component must render SVG content.
   * Each node visual is mounted in its own Vue application.
   * For example, an SVG component can declare the built-in props and use node-local dimensions:
   *
   * @example
   * ```vue
   * <script setup lang="ts">
   * import type { INode, IRenderContext } from '@yfiles/yfiles'
   * type NodeTag = { title: string }
   * const props = defineProps<{
   *   node: INode
   *   zoom: number
   *   tag: NodeTag
   * }>()
   * </script>
   * <template>
   *   <g>
   *     <rect :width="props.node.layout.width" :height="props.node.layout.height" />
   *     <text>{{ props.tag.title }}</text>
   *   </g>
   * </template>
   * ```
   */
  component: Component<NodeComponentProps<TTag, TCustomProps>>
  /**
   * Additional component props, including shared application state.
   *
   * @remarks
   * Reactive values stay reactive in the mounted component and can update it without recreating the
   * visual.
   */
  props?: TCustomProps
  /**
   * Vue plugins installed on the separate app created for each node visual.
   * @remarks
   * Plugins are installed when the visual is created and are unmounted automatically with it.
   */
  plugins?: readonly Plugin[]
}

type Cache<TTag = unknown, TCustomProps extends object = {}> = {
  app: App
  props: ShallowReactive<NodeComponentProps<TTag, TCustomProps>>
}

type HtmlNodeVisual = TaggedHtmlVisual<HTMLDivElement, Cache>

type SvgNodeVisual = TaggedSvgVisual<SVGGElement, Cache>

type ComponentNodeStyleVisual = HtmlNodeVisual | SvgNodeVisual

type ComponentNodeStyle = HtmlComponentNodeStyle | SvgComponentNodeStyle

/**
 * Shared renderer for {@link SvgComponentNodeStyle} and {@link HtmlComponentNodeStyle}.
 */
class ComponentNodeStyleRenderer<TTag, TCustomProps extends object = {}> extends BaseClass(
  INodeStyleRenderer,
  IBoundsProvider,
  ILookup,
  IHitTestable,
  ILassoTestable,
  IMarqueeTestable,
  IShapeGeometry,
  IVisibilityTestable,
  IVisualCreator,
) {
  private readonly visualType: 'html' | 'svg'
  private node!: INode
  private style!: ComponentNodeStyle

  constructor(visualType: 'html' | 'svg') {
    super()
    this.visualType = visualType
  }

  private configure(node: INode, style: ComponentNodeStyle): void {
    this.node = node
    this.style = style
  }

  createVisual(context: IRenderContext): ComponentNodeStyleVisual {
    const document = context.canvasComponent?.htmlElement.ownerDocument
    if (!document) {
      throw new Error('ComponentNodeStyle requires a browser render context')
    }

    const props = this.createProps(context)
    const app = createApp({
      render: () => h(this.style.component, props),
    })
    for (const plugin of this.style.plugins ?? []) {
      app.use(plugin)
    }

    if (this.visualType === 'svg') {
      const svgGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      const visual = SvgVisual.from(svgGroup, { app, props })

      app.mount(svgGroup)
      SvgVisual.setTranslate(svgGroup, this.node.layout.x, this.node.layout.y)
      this.registerDisposeCallback(context, visual)
      return visual
    }

    const element = document.createElement('div')
    const visual = HtmlVisual.from(element, { app, props })

    app.mount(element)
    HtmlVisual.setLayout(element, this.node.layout)
    this.registerDisposeCallback(context, visual)
    return visual
  }

  updateVisual(
    context: IRenderContext,
    oldVisual: ComponentNodeStyleVisual,
  ): ComponentNodeStyleVisual {
    Object.assign(oldVisual.tag.props, this.createProps(context))
    if (this.visualType === 'svg') {
      SvgVisual.setTranslate(
        (oldVisual as SvgNodeVisual).svgElement,
        this.node.layout.x,
        this.node.layout.y,
      )
    } else {
      HtmlVisual.setLayout((oldVisual as HtmlNodeVisual).element, this.node.layout)
    }
    return oldVisual
  }

  getBounds(_context: ICanvasContext): Rect {
    return this.node.layout.toRect()
  }

  getBoundsProvider(node: INode, style: ComponentNodeStyle): IBoundsProvider {
    this.configure(node, style)
    return this
  }

  getContext(node: INode, style: ComponentNodeStyle): ILookup {
    this.configure(node, style)
    return this
  }

  getHitTestable(node: INode, style: ComponentNodeStyle): IHitTestable {
    this.configure(node, style)
    return this
  }

  getIntersection(inner: Point, outer: Point): Point | null {
    const intersection = this.getOutline().findLineIntersection(outer, inner)
    if (intersection < Number.POSITIVE_INFINITY) {
      return Point.from({
        x: outer.x + intersection * (inner.x - outer.x),
        y: outer.y + intersection * (inner.y - outer.y),
      })
    }
    return null
  }

  getLassoTestable(node: INode, style: ComponentNodeStyle): ILassoTestable {
    this.configure(node, style)
    return this
  }

  getMarqueeTestable(node: INode, style: ComponentNodeStyle): IMarqueeTestable {
    this.configure(node, style)
    return this
  }

  getOutline(): GeneralPath {
    const path = new GeneralPath(4)
    path.appendRectangle(this.node.layout, false)
    return path
  }

  getShapeGeometry(node: INode, style: ComponentNodeStyle): IShapeGeometry {
    this.configure(node, style)
    return this
  }

  getVisibilityTestable(node: INode, style: ComponentNodeStyle): IVisibilityTestable {
    this.configure(node, style)
    return this
  }

  getVisualCreator(node: INode, style: ComponentNodeStyle): IVisualCreator {
    this.configure(node, style)
    return this
  }

  isHit(context: IInputModeContext, location: Point): boolean {
    return this.getOutline().areaOrPathContains(location, context.hitTestRadius)
  }

  isInBox(context: IInputModeContext, rectangle: Rect): boolean {
    return rectangle.intersects(this.getBounds(context))
  }

  isInPath(context: IInputModeContext, lassoPath: GeneralPath): boolean {
    return lassoPath.areaIntersects(this.getOutline(), context.hitTestRadius)
  }

  isInside(location: Point): boolean {
    return this.getOutline().areaContains(location)
  }

  isVisible(_context: ICanvasContext, rectangle: Rect): boolean {
    return rectangle.intersects(Rect.from(this.node.layout))
  }

  lookup<T>(_type: Constructor<T>): T | null {
    return null
  }

  private registerDisposeCallback<TVisual extends ComponentNodeStyleVisual>(
    context: IRenderContext,
    visual: TVisual,
  ): void {
    context.setDisposeCallback(visual, (_context, removedVisual, dispose) => {
      if (dispose) {
        removedVisual.tag.app.unmount()
        return null
      }
      return removedVisual
    })
  }

  private createProps(
    context: IRenderContext,
  ): ShallowReactive<NodeComponentProps<TTag, TCustomProps>> {
    return shallowReactive<NodeComponentProps<TTag, TCustomProps>>({
      ...this.style.props,
      node: this.node,
      zoom: context.zoom,
      tag: this.node.tag as TTag,
    } as NodeComponentProps<TTag, TCustomProps>)
  }
}

/**
 * An `INodeStyle` that renders its Vue component inside an SVG `<g>`.
 *
 * @remarks
 * The component receives the built-in `node`, `zoom`, and `tag` props, plus the additional
 * values supplied through {@link ComponentNodeStyleOptions.props}. Each visual owns a separate
 * Vue application; its built-in props are refreshed when yFiles updates the visual, and the app is
 * unmounted when the visual is disposed. The SVG group is translated to the node's location, so
 * render in node-local coordinates and use `node.layout` for dimensions. This style renders the
 * component as SVG, which can also be included in graph exports using yFiles'
 * {@link @yfiles/yfiles.SvgExport}. Built-in yFiles styles are more performant for simple nodes.
 *
 * @see {@link HtmlComponentNodeStyle}
 */
export class SvgComponentNodeStyle<
  TTag = unknown,
  TCustomProps extends object = {},
> extends BaseClass(INodeStyle) {
  private readonly _renderer: INodeStyleRenderer
  /**
   * The Vue component rendered for each node.
   *
   * @remarks
   * It receives the node, zoom, and tag,
   * together with any additional props supplied by {@link ComponentNodeStyleOptions.props}. Render
   * SVG content in node-local coordinates for this style.
   */
  readonly component: Component<NodeComponentProps<TTag, TCustomProps>>
  /**
   * Additional props supplied to {@link component} alongside the built-in `node`, `zoom`, and
   * `tag` props.
   */
  readonly props?: TCustomProps
  /**
   * Vue plugins installed on the separate app created for each node visual.
   * @remarks
   * They are installed when the visual is created and unmounted with it.
   */
  readonly plugins?: readonly Plugin[]

  constructor(options: ComponentNodeStyleOptions<TTag, TCustomProps>) {
    super()
    this.component = options.component
    this.props = options.props
    this.plugins = options.plugins
    this._renderer = new ComponentNodeStyleRenderer('svg')
  }

  clone(): this {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), this)
  }

  /** The yFiles renderer used to create and update this node's component visual. */
  get renderer(): INodeStyleRenderer {
    return this._renderer
  }
}

/**
 * An `INodeStyle` that renders its Vue component inside an HTML `<div>`.
 *
 * @remarks
 * The component receives the built-in `node`, `zoom`, and `tag` props, plus the additional
 * values supplied through {@link ComponentNodeStyleOptions.props}. Each visual owns a separate
 * Vue application; its built-in props are refreshed when yFiles updates the visual, and the app is
 * unmounted when the visual is disposed. The HTML container is positioned and sized to match the
 * node's layout. Use this style for HTML/CSS content and controls; HTML visuals may require yFiles
 * HTML visual rasterization for export. Use {@link SvgComponentNodeStyle} when SVG rendering is a
 * better fit for the content; its visual can also be included in vector graph exports using yFiles'
 * {@link @yfiles/yfiles.SvgExport}.
 *
 * @see {@link SvgComponentNodeStyle}
 */
export class HtmlComponentNodeStyle<
  TTag = unknown,
  TCustomProps extends object = {},
> extends BaseClass(INodeStyle) {
  private readonly _renderer: INodeStyleRenderer
  /**
   * The Vue component rendered for each node.
   *
   * @remarks
   * It receives the node, zoom, and tag,
   * together with any additional props supplied by {@link ComponentNodeStyleOptions.props}. Render
   * HTML content inside the provided `<div>`.
   */
  readonly component: Component<NodeComponentProps<TTag, TCustomProps>>
  /**
   * Additional props supplied to {@link component} alongside the built-in `node`, `zoom`, and
   * `tag` props.
   */
  readonly props?: TCustomProps
  /**
   * Vue plugins installed on the separate app created for each node visual
   * @remarks
   * They are installed when the visual is created and unmounted with it.
   */
  readonly plugins?: readonly Plugin[]

  constructor(options: ComponentNodeStyleOptions<TTag, TCustomProps>) {
    super()
    this.component = options.component
    this.props = options.props
    this.plugins = options.plugins
    this._renderer = new ComponentNodeStyleRenderer('html')
  }

  clone(): this {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), this)
  }

  /** The yFiles renderer used to create and update this node's component visual. */
  get renderer(): INodeStyleRenderer {
    return this._renderer
  }
}
