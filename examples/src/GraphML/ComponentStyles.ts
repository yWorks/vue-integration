import { Size } from '@yfiles/yfiles'
import { SvgComponentLabelStyle, SvgComponentNodeStyle } from '@yfiles/vue-integration'
import VueNode from './ComponentNodeStyle.vue'
import VueLabel from './ComponentLabelStyle.vue'

export const componentNodeStyle = new SvgComponentNodeStyle({
  component: VueNode,
})

export type LabelTag = {
  progress?: number
}

export const componentLabelStyle = new SvgComponentLabelStyle<LabelTag>({
  component: VueLabel,
  size: new Size(130, 34),
})
