import type { LinkProps } from 'element-plus/es/components/link/src/link'
import type { TableColumnCtx } from 'element-plus/es/components/table/src/table-column/defaults'
import type { DefaultRow } from 'element-plus/es/components/table/src/table/defaults'
import type { ComponentPublicInstance, Ref, VNode } from 'vue'
import type { BreakPoint, Responsive } from '@/components/Grid/interface'
import type { ProTableProps } from '@/components/ProTable/index.vue'
import type ProTable from '@/components/ProTable/index.vue'

export interface EnumProps {
  label?: string // 选项框显示的文字
  value?: string | number | boolean | any[] // 选项框值
  disabled?: boolean // 是否禁用此选项
  tagType?: string // 当 tag 为 true 时，此选择会指定 tag 显示类型
  children?: EnumProps[] // 为树形选择时，可以通过 children 属性指定子选项
  [key: string]: any
}

export type TypeProps = 'index' | 'selection' | 'radio' | 'expand' | 'sort'

export type SearchType
  = | 'input'
    | 'input-number'
    | 'select'
    | 'select-v2'
    | 'tree-select'
    | 'cascader'
    | 'date-picker'
    | 'time-picker'
    | 'time-select'
    | 'switch'
    | 'slider'

export interface SearchRenderScope {
  searchParam: { [key: string]: any }
  placeholder: string
  clearable: boolean
  options: EnumProps[]
  data: EnumProps[]
}

export type SearchProps = {
  el?: SearchType // 当前项搜索框的类型
  label?: string // 当前项搜索框的 label
  props?: any // 搜索项参数，根据 element plus 官方文档来传递，该属性所有值会透传到组件
  key?: string // 当搜索项 key 不为 prop 属性时，可通过 key 指定
  tooltip?: string // 搜索提示
  order?: number // 搜索项排序（从大到小）
  span?: number // 搜索项所占用的列数，默认为 1 列
  offset?: number // 搜索字段左侧偏移列数
  defaultValue?: string | number | boolean | any[] | Ref<any> // 搜索项默认值
  render?: (scope: SearchRenderScope) => VNode // 自定义搜索内容渲染（tsx语法）
  class?: string // 自定义样式
} & Partial<Record<BreakPoint, Responsive>>

export interface FieldNamesProps {
  label: string
  value: string
  children?: string
}

export interface RenderScope<T extends DefaultRow = DefaultRow> {
  row: T
  $index: number
  column: TableColumnCtx<T>
  [key: string]: any
}

export interface HeaderRenderScope<T extends DefaultRow = DefaultRow> {
  $index: number
  column: TableColumnCtx<T>
  [key: string]: any
}

export interface ExtraProps {
  dataAttribute?: {
    ignore?: boolean // 是否忽略该属性
    [key: string]: any
  }
  [key: string]: any
}

/**
 * ProTableLinkProps 参考 el-link 属性，所有属性可选，默认值如下：
 * @see https://github.com/element-plus/element-plus/blob/dev/docs/en-US/component/link.md#attributes
 * @property {string | Function} href - 跳转地址，默认 ''
 * @property {string} type - 类型，可选值：primary/success/warning/danger/info，默认 'primary'
 * @property {boolean|string} underline - 是否有下划线，默认 always
 * @property {boolean} disabled - 是否禁用，默认 false
 * @property {string} target - 跳转方式，默认 '_self'
 * @property {any} icon - 图标，默认 undefined
 * @property {any} [key: string] - 其他属性，默认 undefined
 */
export interface ProTableLinkProps extends Partial<Omit<LinkProps, 'href'>> {
  /** 跳转地址，可以为字符串或函数(row) => string，默认 '' */
  href?: string | ((row: any) => string)
  /** 类型，默认 'primary' */
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  /** 是否有下划线，默认 hover */
  underline?: 'always' | 'never' | 'hover'
  /** 是否禁用，默认 false */
  disabled?: boolean
  /** 跳转方式，默认 '_self' */
  target?: '_blank' | '_self' | '_parent' | '_top'
  /** 图标，默认 undefined */
  icon?: any
  [key: string]: any
}

export interface ColumnProps<T extends DefaultRow = DefaultRow> extends Partial<Omit<TableColumnCtx<T>, 'type' | 'children' | 'renderCell' | 'renderHeader'>> {
  type?: TypeProps // 列类型
  tag?: boolean | Ref<boolean> // 是否是标签展示
  isShow?: boolean | Ref<boolean> // 是否显示在表格当中
  isSetting?: boolean | Ref<boolean> // 是否在 ColSetting 中可配置
  isSearch?: boolean | Ref<boolean> // 是否在 SearchForm 显示, 默认true
  search?: SearchProps | undefined // 搜索项配置
  enum?: EnumProps[] | Ref<EnumProps[]> | ((params?: any) => Promise<any>) // 枚举字典
  isFilterEnum?: boolean | Ref<boolean> // 当前单元格值是否根据 enum 格式化（示例：enum 只作为搜索项数据）
  fieldNames?: FieldNamesProps // 指定 label && value && children 的 key 值
  headerRender?: (scope: HeaderRenderScope<T>) => VNode // 自定义表头内容渲染（tsx语法）
  render?: (scope: RenderScope<T>) => VNode | string // 自定义单元格内容渲染（tsx语法）
  _children?: ColumnProps<T>[] // 多级表头
  directives?: 'copy' // 指令, 目前只支持 copy
  formatType?: 'time' | 'money' // 格式化单元格值模板
  temp?: any // 例如YYYY-MM-DD HH:mm:ss 或者千分位,用数字位置来指定千分位位置,默认3
  prefix?: string | number // 字符拼接前缀
  suffix?: string | number // 字符拼接后缀
  extra?: ExtraProps // 额外数据
  link?: ProTableLinkProps
}

export type ProTableInstance = Omit<InstanceType<typeof ProTable>, keyof ComponentPublicInstance | keyof ProTableProps>
