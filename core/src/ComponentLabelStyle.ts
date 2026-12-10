import {
  BaseClass,
  type Constructor,
  GeneralPath,
  HtmlVisual,
  IBoundsProvider,
  ICanvasContext,
  IHitTestable,
  IInputModeContext,
  ILabel,
  ILabelStyle,
  ILabelStyleRenderer,
  ILassoTestable,
  ILookup,
  IMarqueeTestable,
  IRenderContext,
  IVisibilityTestable,
  IVisualCreator,
  LabelStyleBase,
  type Point,
  Rect,
  Size,
  type SizeConvertible,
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
 * Built-in props provided to a component rendered by {@link SvgComponentLabelStyle} or
 * {@link HtmlComponentLabelStyle}.
 *
 * @typeParam TTag - Type of the label's tag.
 */
export type LabelComponentProps<TTag = unknown> = {
  /** The label represented by this visual. */
  label: ILabel
  /** The current zoom of the {@link @yfiles/yfiles.GraphComponent}. */
  zoom: number
  /** The label's tag, passed through as-is. */
  tag: TTag
}

/**
 * Configuration for {@link SvgComponentLabelStyle} and {@link HtmlComponentLabelStyle}.
 *
 * @typeParam TTag - Type of the label's tag.
 * @typeParam TCustomProps - Additional props supplied to the Vue component.
 */
export type ComponentLabelStyleOptions<TTag = unknown, TCustomProps extends object = {}> = {
  /**
   * The component that renders the label.
   *
   * @remarks
   * It receives `label`, `zoom`, and `tag` props, as well as the additional props in `props`.
   * Read the label's dimensions from `label.layout`. In SVG mode, the component must render SVG
   * content. Each label visual is mounted in its own Vue application.
   */
  component: Component<LabelComponentProps<TTag> & TCustomProps>
  /**
   * Additional component props, including shared application state.
   *
   * @remarks
   * Reactive values stay reactive in the mounted component and can update it without recreating the
   * visual.
   */
  props?: TCustomProps
  /** Vue plugins installed on the separate app created for each label visual. */
  plugins?: readonly Plugin[]
  /**
   * The preferred label size.
   *
   * @remarks
   * Defaults to `(100, 50)`.
   */
  size?: Size | SizeConvertible
}

type Cache<TTag = unknown, TCustomProps extends object = {}> = {
  app: App
  props: ShallowReactive<LabelComponentProps<TTag> & TCustomProps>
}

type HtmlLabelVisual = TaggedHtmlVisual<HTMLDivElement, Cache>

type SvgLabelVisual = TaggedSvgVisual<SVGGElement, Cache>

type ComponentLabelStyleVisual = HtmlLabelVisual | SvgLabelVisual

type ComponentLabelStyle = HtmlComponentLabelStyle | SvgComponentLabelStyle

/**
 * Shared renderer for {@link SvgComponentLabelStyle} and {@link HtmlComponentLabelStyle}.
 */
class ComponentLabelStyleRenderer<TTag, TCustomProps extends object = {}> extends BaseClass(
  ILabelStyleRenderer,
  IBoundsProvider,
  ILookup,
  IHitTestable,
  ILassoTestable,
  IMarqueeTestable,
  IVisibilityTestable,
  IVisualCreator,
) {
  private readonly visualType: 'html' | 'svg'
  private label!: ILabel
  private style!: ComponentLabelStyle

  constructor(visualType: 'html' | 'svg') {
    super()
    this.visualType = visualType
  }

  private configure(label: ILabel, style: ComponentLabelStyle): void {
    this.label = label
    this.style = style
  }

  createVisual(context: IRenderContext): ComponentLabelStyleVisual {
    const document = context.canvasComponent?.htmlElement.ownerDocument
    if (!document) {
      throw new Error('ComponentLabelStyle requires a browser render context')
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
      LabelStyleBase.createLayoutTransform(context, this.label.layout, true).applyTo(svgGroup)
      this.registerDisposeCallback(context, visual)
      return visual
    }

    const element = document.createElement('div')
    const visual = HtmlVisual.from(element, { app, props })

    app.mount(element)
    HtmlVisual.setLayout(element, this.label.layout.bounds)
    this.registerDisposeCallback(context, visual)
    return visual
  }

  updateVisual(
    context: IRenderContext,
    oldVisual: ComponentLabelStyleVisual,
  ): ComponentLabelStyleVisual {
    Object.assign(oldVisual.tag.props, this.createProps(context))

    if (this.visualType === 'svg') {
      LabelStyleBase.createLayoutTransform(context, this.label.layout, true).applyTo(
        (oldVisual as SvgLabelVisual).svgElement,
      )
    } else {
      HtmlVisual.setLayout((oldVisual as HtmlLabelVisual).element, this.label.layout.bounds)
    }
    return oldVisual
  }

  getBounds(_context: ICanvasContext): Rect {
    return this.label.layout.bounds
  }

  getBoundsProvider(label: ILabel, style: ComponentLabelStyle): IBoundsProvider {
    this.configure(label, style)
    return this
  }

  getContext(label: ILabel, style: ComponentLabelStyle): ILookup {
    this.configure(label, style)
    return this
  }

  getHitTestable(label: ILabel, style: ComponentLabelStyle): IHitTestable {
    this.configure(label, style)
    return this
  }

  getLassoTestable(label: ILabel, style: ComponentLabelStyle): ILassoTestable {
    this.configure(label, style)
    return this
  }

  getMarqueeTestable(label: ILabel, style: ComponentLabelStyle): IMarqueeTestable {
    this.configure(label, style)
    return this
  }

  getPreferredSize(label: ILabel, style: ComponentLabelStyle): Size {
    this.configure(label, style)
    return this.style.size
  }

  getVisibilityTestable(label: ILabel, style: ComponentLabelStyle): IVisibilityTestable {
    this.configure(label, style)
    return this
  }

  getVisualCreator(label: ILabel, style: ComponentLabelStyle): IVisualCreator {
    this.configure(label, style)
    return this
  }

  isHit(context: IInputModeContext, location: Point): boolean {
    return this.label.layout.toOrientedRectangle().contains(location, context.hitTestRadius)
  }

  isInBox(context: IInputModeContext, rectangle: Rect): boolean {
    return rectangle.intersects(this.label.layout, context.hitTestRadius)
  }

  isInPath(context: IInputModeContext, lassoPath: GeneralPath): boolean {
    const path = new GeneralPath(4)
    path.appendRectangle(this.label.layout.bounds, false)
    return lassoPath.areaIntersects(path, context.hitTestRadius)
  }

  isVisible(_context: ICanvasContext, rectangle: Rect): boolean {
    return rectangle.intersects(this.label.layout.bounds)
  }

  lookup<T>(_type: Constructor<T>): T | null {
    return null
  }

  private createProps(
    context: IRenderContext,
  ): ShallowReactive<LabelComponentProps<TTag> & TCustomProps> {
    return shallowReactive<LabelComponentProps<TTag> & TCustomProps>({
      ...this.style.props,
      label: this.label,
      zoom: context.zoom,
      tag: this.label.tag as TTag,
    } as LabelComponentProps<TTag> & TCustomProps)
  }

  private registerDisposeCallback<TVisual extends ComponentLabelStyleVisual>(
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
}

/**
 * An {@link @yfiles/yfiles.ILabelStyle} implementation that renders its Vue component inside an SVG `<g>`.
 *
 * @remarks
 * It is recommended to use this style when the label should display more than plain text
 * with or without a background and with or without an icon (for example, rich interactive
 * widgets, complex structured content, or custom Vue components). Otherwise, the built-in
 * yFiles {@link @yfiles/yfiles.LabelStyle} is the better, more performant choice.
 *
 * Each label visual owns a Vue application that receives `label`, `zoom`, and `tag` plus any
 * {@link ComponentLabelStyleOptions.props | additional props}. Its built-in props are refreshed
 * when yFiles updates the visual, and the app is unmounted when the visual is disposed. The SVG
 * group follows yFiles' label-layout transform, so render in label-local coordinates. The configured
 * `size` is the preferred size reported to yFiles and defaults to `(100, 50)`.
 *
 * ### Visual Type and Graph Export
 * - Choose this style when you want the component rendered as SVG; its visual can also be included
 *   in graph exports using yFiles' {@link @yfiles/yfiles.SvgExport}. Use {@link HtmlComponentLabelStyle}
 *   for content that needs browser HTML layout.
 * - Use {@link SvgText} for multiline or wrapped text in an SVG template.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import type { ILabel, IRenderContext } from '@yfiles/yfiles'
 * import { SvgText } from '@yfiles/vue-integration'
 * type LabelTag = { text: string }
 * const props = defineProps<{ label: ILabel; zoom: number; tag: LabelTag }>()
 * </script>
 * <template>
 *   <g>
 *     <rect :width="120" :height="40" rx="5" fill="#eef2f7" stroke="#336699" />
 *     <SvgText :content="props.tag.text" :x="6" :y="6" :width="108" :height="28" />
 *   </g>
 * </template>
 * ```
 *
 * ```ts
 * import {
 *   SvgComponentLabelStyle,
 * } from '@yfiles/vue-integration'
 * import LabelComponent from './LabelComponent.vue'
 *
 * type LabelTag = { text: string }
 *
 * const labelStyle = new SvgComponentLabelStyle<LabelTag>({ component: LabelComponent, size: [120, 40] })
 * ```
 *
 * @typeParam TTag - Type of the label's tag.
 * @typeParam TCustomProps - Type of the {@link ComponentLabelStyleOptions.props}.
 *
 * @see {@link SvgText}
 */
export class SvgComponentLabelStyle<
  TTag = unknown,
  TCustomProps extends object = {},
> extends BaseClass(ILabelStyle) {
  private readonly _renderer: ILabelStyleRenderer
  /**
   * The Vue component rendered for each label.
   *
   * @remarks
   * It receives the label, zoom, and tag,
   * together with any additional props supplied by {@link ComponentLabelStyleOptions.props}. Render
   * SVG content in label-local coordinates for this style.
   */
  readonly component: Component<LabelComponentProps<TTag> & TCustomProps>
  /**
   * Additional props supplied to {@link component} alongside the built-in `label`, `zoom`, and
   * `tag` props.
   */
  readonly props?: TCustomProps
  /**
   * Vue plugins installed on the separate app created for each label visual.
   * @remarks
   * They are installed when the visual is created and unmounted with it.
   */
  readonly plugins?: readonly Plugin[]
  /**
   * The preferred label size reported to yFiles.
   *
   * @remarks
   * Defaults to `(100, 50)` when omitted from the constructor options.
   */
  readonly size: Size

  constructor(options: ComponentLabelStyleOptions<TTag, TCustomProps>) {
    super()
    this.component = options.component
    this.props = options.props
    this.plugins = options.plugins
    this.size = Size.from(options.size ?? [100, 50])
    this._renderer = new ComponentLabelStyleRenderer('svg')
  }

  clone(): this {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), this)
  }

  get renderer(): ILabelStyleRenderer {
    return this._renderer
  }
}

/**
 * An {@link @yfiles/yfiles.ILabelStyle} implementation that renders its Vue component inside an HTML `<div>`.
 *
 * @remarks
 * It is recommended to use this style when the label should display more than plain text
 * with or without a background and with or without an icon (for example, rich interactive
 * widgets, complex structured content, or custom Vue components). Otherwise, the built-in
 * yFiles {@link @yfiles/yfiles.LabelStyle} is the better, more performant choice.
 *
 * Each label visual owns a Vue application that receives `label`, `zoom`, and `tag` plus any
 * {@link ComponentLabelStyleOptions.props | additional props}. Its built-in props are refreshed
 * when yFiles updates the visual, and the app is unmounted when the visual is disposed. The HTML
 * container is positioned and sized to match the label's layout bounds. The configured `size` is
 * the preferred size reported to yFiles and defaults to `(100, 50)`. HTML visuals may require
 * yFiles HTML visual rasterization for export.
 *
 * ### Visual Type and Graph Export
 * - Use {@link SvgComponentLabelStyle} when SVG rendering is a better fit for the content; its
 *   visual can also be included in vector graph exports using yFiles' {@link @yfiles/yfiles.SvgExport}.
 *   HTML visuals use browser HTML layout and may require HTML visual rasterization for export.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import type { ILabel, IRenderContext } from '@yfiles/yfiles'
 * type LabelTag = { text: string }
 * const props = defineProps<{ label: ILabel; zoom: number; tag: LabelTag }>()
 * </script>
 * <template>
 *   <div class="label">
 *     <i class="icon" aria-hidden="true" />
 *     <span>{{ props.label.text }}: {{ props.tag.text }}</span>
 *   </div>
 * </template>
 * ```
 *
 * ```ts
 * import {
 *   HtmlComponentLabelStyle,
 * } from '@yfiles/vue-integration'
 * import LabelComponent from './LabelComponent.vue'
 *
 * type LabelTag = { text: string }
 *
 * const labelStyle = new HtmlComponentLabelStyle<LabelTag>({ component: LabelComponent, size: [120, 40] })
 * ```
 *
 * @typeParam TTag - Type of the label's tag.
 * @typeParam TCustomProps - Type of the {@link ComponentLabelStyleOptions.props}.
 * @see {@link SvgComponentLabelStyle}
 */
export class HtmlComponentLabelStyle<
  TTag = unknown,
  TCustomProps extends object = {},
> extends BaseClass(ILabelStyle) {
  private readonly _renderer: ILabelStyleRenderer
  /**
   * The Vue component rendered for each label.
   *
   * @remarks
   * It receives the label, zoom, and tag,
   * together with any additional props supplied by {@link ComponentLabelStyleOptions.props}. Render
   * HTML content inside the provided `<div>`.
   */
  readonly component: Component<LabelComponentProps<TTag> & TCustomProps>
  /**
   * Additional props supplied to {@link component} alongside the built-in `label`, `zoom`, and
   * `tag` props.
   */
  readonly props?: TCustomProps
  /**
   * Vue plugins installed on the separate app created for each label visual.
   * @remarks
   * They are installed when the visual is created and unmounted with it.
   */
  readonly plugins?: readonly Plugin[]
  /**
   * The preferred label size reported to yFiles.
   *
   * @remarks
   * Defaults to `(100, 50)` when omitted from the constructor options.
   */
  readonly size: Size

  constructor(options: ComponentLabelStyleOptions<TTag, TCustomProps>) {
    super()
    this.component = options.component
    this.props = options.props
    this.plugins = options.plugins
    this.size = Size.from(options.size ?? [100, 50])
    this._renderer = new ComponentLabelStyleRenderer('html')
  }

  clone(): this {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), this)
  }

  get renderer(): ILabelStyleRenderer {
    return this._renderer
  }
}
