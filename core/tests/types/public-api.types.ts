import type {
  ComponentLabelStyleOptions,
  ComponentNodeStyleOptions,
  GraphOverview,
  GraphViewInstance,
  LabelComponentProps,
  MountContent,
  MountedContent,
  NodeComponentProps,
} from '../../index.ts'
import type { SvgTextProps } from '../../src/SvgText.vue'

type Equal<Actual, Expected> =
  (<T>() => T extends Actual ? 1 : 2) extends <T>() => T extends Expected ? 1 : 2 ? true : false
type Assert<T extends true> = T

type SvgTextVisiblePropCompatibility = Assert<Equal<SvgTextProps['visible'], boolean | undefined>>
type SvgTextContentPropCompatibility = Assert<
  Equal<SvgTextProps['content'], string | number | boolean | undefined>
>

export type PublicApiTypeAssertions = [
  GraphViewInstance,
  GraphViewInstance['graphComponent'],
  GraphViewInstance['mountContent'],
  InstanceType<typeof GraphOverview>['graphOverview'],
  LabelComponentProps,
  MountContent,
  MountedContent,
  NodeComponentProps,
  ComponentLabelStyleOptions,
  ComponentNodeStyleOptions,
  SvgTextProps,
  SvgTextVisiblePropCompatibility,
  SvgTextContentPropCompatibility,
]
