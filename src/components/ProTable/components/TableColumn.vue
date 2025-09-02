<template>
  <RenderTableColumn v-bind="column" />
</template>

<script lang="tsx" name="TableColumn" setup>
import type { TableColumnCtx } from 'element-plus'
import type { ColumnProps, HeaderRenderScope, RenderScope } from '@/components/ProTable/interface'
import { resolveDirective, withDirectives } from 'vue'
import { filterEnum, formatAmount, formatDataAttributes, formatStr, formatValue, handleProp, handleRowAccordingToProp } from '@/utils'

defineProps<{ column: ColumnProps }>()

const slots = useSlots()

const enumMap = inject('enumMap', ref(new Map()))

// 表格列属性中需要排除的特殊属性
const EXCLUDED_COLUMN_PROPS = ['prefix', 'suffix', 'formatType', 'temp', 'isFilterEnum'] as (keyof ColumnProps)[]

// 提取适用于el-table-column的属性
function extractTableColumnProps(props: ColumnProps): Partial<TableColumnCtx<any>> {
  const result: Record<string, any> = {}

  for (const [key, value] of Object.entries(props)) {
    if (!EXCLUDED_COLUMN_PROPS.includes(key as keyof ColumnProps)) {
      result[key] = value
    }
  }

  return result
}

// 渲染表格数据
function renderCellData(item: ColumnProps, scope: RenderScope<any>) {
  // 获取内容值
  const content = enumMap.value.get(item.prop) && item.isFilterEnum
    ? filterEnum(handleRowAccordingToProp(scope.row, item.prop!), enumMap.value.get(item.prop)!, item.fieldNames)
    : formatValue(handleRowAccordingToProp(scope.row, item.prop!))

  // 如果内容为空则显示占位符
  if (['', null, undefined, '-'].includes(content)) {
    return '-'
  }

  const prefix = item.prefix ?? ''
  const suffix = item.suffix ?? ''

  // 根据内容类型和格式化要求处理
  if (['string', 'number'].includes(typeof content)) {
    if (item.formatType === 'time') {
      return `${prefix}${formatStr(content, item.temp)}${suffix}`
    }
    if (item.formatType === 'money') {
      return `${prefix}${formatAmount(content, item.temp, true, 2)}${suffix}`
    }
  }

  // 默认显示内容
  return `${prefix}${content}${suffix}`
}

// 获取 tag 类型
function getTagType(item: ColumnProps, scope: RenderScope<any>) {
  return (
    filterEnum(handleRowAccordingToProp(scope.row, item.prop!), enumMap.value.get(item.prop), item.fieldNames, 'tag') || 'primary'
  )
}

function RenderTableColumn(item: ColumnProps) {
  const vCopy = item.directives === 'copy' ? resolveDirective('copy') : null

  return (
    item.isShow && (
      <el-table-column
        {...extractTableColumnProps(item)}
        align={item.align ?? 'left'}
        showOverflowTooltip={item.showOverflowTooltip ?? item.prop !== 'operation'}
        {...formatDataAttributes(item.extra?.dataAttribute)}
      >
        {{
          default: (scope: RenderScope<any>) => {
            const content = renderCellData(item, scope)
            const tagType = getTagType(item, scope)

            const cellContent = <span>{content}</span>

            // 应用 v-copy 指令
            const cellContentWithCopy
              = item.directives === 'copy' ? withDirectives(cellContent, [[vCopy!, content]]) : cellContent

            if (item._children) {
              return item._children.map(child => RenderTableColumn(child))
            }
            if (item.render) {
              const renderResult = item.render(scope)
              const vnode = typeof renderResult === 'string' ? h('span', {}, renderResult) : renderResult
              return withDirectives(vnode, [[vCopy!, content]])
            }
            if (item.formatter) {
              return withDirectives(<span>{item.formatter(scope.row, scope.column, scope.row[item.prop!], scope.$index)}</span>, [
                [vCopy!, content]
              ])
            }
            if (item.prop && slots[handleProp(item.prop)]) {
              const slotContent = slots[handleProp(item.prop)]!(scope)
              const wrappedSlotContent = Array.isArray(slotContent) ? h('span', {}, slotContent) : slotContent
              return withDirectives(wrappedSlotContent, [[vCopy!, content]])
            }
            if (item.tag && tagType && content !== '-') {
              return <el-tag type={tagType}>{cellContentWithCopy}</el-tag>
            }
            // 如果有 link 配置，渲染 el-link，支持 href 为函数
            if (item.link && content !== '-') {
              const { href, ...linkProps } = item.link
              let linkHref = ''
              if (typeof href === 'function') {
                linkHref = href(scope.row)
              } else {
                linkHref = href || ''
              }
              const resetLinkProps = {
                type: 'primary', // 默认 primary
                underline: 'always', // 默认 always
                disabled: false, // 默认 false
                target: '_self', // 默认 _self
                icon: undefined, // 默认 undefined
                ...linkProps
              }
              return (
                <el-link href={linkHref} {...resetLinkProps}>
                  {cellContentWithCopy}
                </el-link>
              )
            }
            return cellContentWithCopy
          },
          header: (scope: HeaderRenderScope<any>) => {
            if (item.headerRender)
              return item.headerRender(scope)
            if (item.prop && slots[`${handleProp(item.prop)}Header`])
              return slots[`${handleProp(item.prop)}Header`]!(scope)
            return item.label
          }
        }}
      </el-table-column>
    )
  )
}
</script>
