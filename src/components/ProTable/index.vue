<!-- 📚📚📚 Pro-Table 文档: https://juejin.cn/post/7166068828202336263 -->

<template>
  <!-- 查询表单 -->
  <div v-if="isShowSearch">
    <slot
      name="search"
      :search="_search"
      :reset="_reset"
      :columns="searchColumns"
      :search-param="searchParam"
      :search-col="searchCol"
    >
      <SearchForm
        :search="_search"
        :reset="_reset"
        :columns="searchColumns"
        :search-param="searchParam"
        :search-col="searchCol"
        :show-search="showSearch"
        :show-reset="showReset"
      />
    </slot>
  </div>

  <!-- 表格主体 -->
  <div class="card table-main">
    <!-- 表格头部 操作按钮 -->
    <div class="table-header">
      <div class="header-button-lf">
        <slot :is-selected="isSelected" :selected-list="selectedList" :selected-list-ids="selectedListIds" name="tableHeader" />
      </div>
      <div v-if="toolButton" class="header-button-ri">
        <slot name="toolButton">
          <el-tooltip :show-after="500" content="刷新" placement="top">
            <el-button v-if="showToolButton('refresh')" :icon="Refresh" circle @click="getTableList" />
          </el-tooltip>
          <el-tooltip :show-after="500" content="列设置" placement="top">
            <el-button v-if="showToolButton('setting') && columns.length" :icon="Operation" circle @click="openColSetting" />
          </el-tooltip>
          <el-tooltip :content="isShowSearch ? '隐藏筛选' : '显示筛选'" :show-after="500" placement="top">
            <el-button
              v-if="showToolButton('search') && searchColumns?.length"
              :icon="Search"
              circle
              @click="isShowSearch = !isShowSearch"
            />
          </el-tooltip>
        </slot>
      </div>
    </div>
    <!-- 表格主体 -->
    <ElTable
      :id="uuid"
      v-bind="$attrs"
      ref="tableRef"
      :border="border"
      :data="processTableData"
      :row-key="rowKey"
      :tree-props="treeProps"
      :default-sort="props.defaultSort"
      @selection-change="selectionChange"
      @sort-change="handleSortChange"
    >
      <!-- 默认插槽 -->
      <slot />
      <template v-for="item in tableColumns" :key="item">
        <!-- selection || radio || index || expand || sort -->
        <el-table-column
          v-if="item.type && columnTypes.includes(item.type)"
          :align="item.align ?? 'left'"
          :reserve-selection="item.type === 'selection'"
          v-bind="{
            ...item,
            ...formatDataAttributes(item.extra?.dataAttribute),
          }"
        >
          <template #default="scope">
            <!-- expand -->
            <template v-if="item.type === 'expand'">
              <component :is="item.render" v-if="item.render" v-bind="scope" />
              <slot v-else :name="item.type" v-bind="scope" />
            </template>
            <!-- radio -->
            <el-radio v-if="item.type === 'radio'" v-model="radio" :label="scope.row[rowKey]">
              <i />
            </el-radio>
            <!-- sort -->
            <el-tag v-if="item.type === 'sort'" class="move">
              <el-icon><DCaret /></el-icon>
            </el-tag>
          </template>
        </el-table-column>
        <!-- other -->
        <TableColumn v-else :column="item">
          <template v-for="(slotName, index) in Object.keys($slots)" :key="index" #[slotName]="scope">
            <slot :name="slotName" v-bind="scope" />
          </template>
        </TableColumn>
      </template>
      <!-- 插入表格最后一行之后的插槽 -->
      <template #append>
        <slot name="append" />
      </template>
      <!-- 无数据 -->
      <template #empty>
        <div class="table-empty">
          <slot name="empty">
            <el-empty description="暂无数据" />
          </slot>
        </div>
      </template>
    </ElTable>
    <!-- 分页组件 -->
    <slot name="pagination">
      <Pagination
        v-if="pagination"
        :handle-current-change="handleCurrentChange"
        :handle-size-change="handleSizeChange"
        :pageable="pageable"
        :page-sizes="pageSizes"
      />
    </slot>
  </div>
  <!-- 列设置 -->
  <ColSetting v-if="toolButton" ref="colRef" v-model:col-setting="colSetting" />
</template>

<script lang="ts" name="ProTable" setup>
import type { BreakPoint } from '@/components/Grid/interface'
import type { ColumnProps, TypeProps } from '@/components/ProTable/interface'
import { DCaret, Operation, Refresh, Search } from '@element-plus/icons-vue'
import { ElTable } from 'element-plus'
import Sortable from 'sortablejs'
import { computed, onActivated, onDeactivated, onMounted, provide, ref, unref, watch } from 'vue'
import SearchForm from '@/components/SearchForm/index.vue'
// import { useActivationHook } from '@/hooks'
import { useSelection } from '@/hooks/useSelection'
import { useTable } from '@/hooks/useTable'
import { formatDataAttributes, generateUUID, handleProp } from '@/utils'
import allStore from '@/utils/ezStore'
// import { computed, onMounted, provide, reactive, ref, unref, watch } from 'vue'
import ColSetting from './components/ColSetting.vue'
import Pagination from './components/Pagination.vue'
import TableColumn from './components/TableColumn.vue'

export interface ProTableProps {
  columns?: ColumnProps[] // 列配置项  ==> 必传
  data?: any[] // 静态 table data 数据，若存在则不会使用 requestApi 返回的 data ==> 非必传
  requestApi?: (params: any) => Promise<any> // 请求表格数据的 api ==> 非必传
  requestAuto?: boolean // 是否自动执行请求 api ==> 非必传（默认为true）
  requestError?: (params: any) => void // 表格 api 请求错误监听 ==> 非必传
  dataCallback?: (data: any) => any // 返回数据的回调函数，可以对数据进行处理 ==> 非必传
  title?: string // 表格标题 ==> 非必传
  pagination?: boolean // 是否需要分页组件 ==> 非必传（默认为true）
  initParam?: any // 初始化请求参数 ==> 非必传（默认为{}）
  border?: boolean // 是否带有纵向边框 ==> 非必传（默认为true）
  toolButton?: ('refresh' | 'setting' | 'search')[] | boolean // 是否显示表格功能按钮 ==> 非必传（默认为true）
  rowKey?: string // 行数据的 Key，用来优化 Table 的渲染，当表格数据多选时，所指定的 id ==> 非必传（默认为 id）
  searchCol?: number | Record<BreakPoint, number> // 表格搜索项 每列占比配置 ==> 非必传 { xs: 1, sm: 2, md: 2, lg: 3, xl: 4 }
  showSearch?: boolean // 是否显示搜索模块 ==> 非必传（默认为true）
  showReset?: boolean // 是否显示重置模块 ==> 非必传（默认为true）
  pageConfig?: {
    // 动态指定分页的key
    pageNum?: string
    pageSize?: string
    total?: string
  }
  // 初始化页码数据
  pageable?: {
    pageSize?: number
    pageNum?: number
    total?: number
  }
  // 分页大小选项
  pageSizes?: number[]
  resultConfig?: {
    // 结果的key
    total?: string
    pageNum?: string
    pageSize?: string
    data?: string
    result?: string
  }
  treeProps?: {
    children?: string
    hasChildren?: string | undefined
    checkStrictly?: boolean
  }
  autoWatch?: boolean // 是否自动监听全局搜索参数 ==> 非必传（默认为true）
  autoClearSelect?: boolean // 翻页查询是否默认清空选中
  customReset?: (params: any) => void // 自定义重置
  autoSortSearch?: boolean // 自定义排序时是否自动触发搜索 ==> 非必传（默认为true）
  sortConfig?: {
    // 排序参数配置
    order?: string // 排序方向参数名，默认为 order
    prop?: string // 排序字段参数名，默认为 prop
  }
  defaultSort?: { // 默认排序 ==> 非必传
    prop: string
    order: 'ascending' | 'descending'
  }
}

// 接受父组件参数，配置默认值
const props = withDefaults(defineProps<ProTableProps>(), {
  columns: () => [],
  requestAuto: true,
  pagination: true,
  initParam: {},
  border: true,
  toolButton: true,
  rowKey: 'id',
  searchCol: () => ({ xs: 1, sm: 2, md: 3, lg: 4, xl: 5 }),
  treeProps: () => ({ children: 'children', hasChildren: 'hasChildren', checkStrictly: false }),
  pageConfig: undefined,
  autoWatch: true,
  autoClearSelect: true,
  showSearch: true,
  showReset: true,
  pageSizes: () => [10, 50, 100, 500, 1000, 2000],
  autoSortSearch: true,
  sortConfig: () => ({ order: 'order', prop: 'prop' }),
  defaultSort: () => ({ prop: '', order: 'ascending' })
})

// 定义 emit 事件
const emit = defineEmits<{
  search: [any]
  reset: [any]
  dragSort: [{ newIndex?: number, oldIndex?: number }]
  sortChange: [{ column: any, prop: string, order: string }]
}>()

// table 实例
const tableRef = ref<InstanceType<typeof ElTable>>()

// 生成组件唯一id
const uuid = ref(`id-${generateUUID()}`)

// column 列类型
const columnTypes: TypeProps[] = ['selection', 'radio', 'index', 'expand', 'sort']

// 是否显示搜索模块
const isShowSearch = ref(true)

// 控制 ToolButton 显示
function showToolButton(key: 'refresh' | 'setting' | 'search') {
  return Array.isArray(props.toolButton) ? props.toolButton.includes(key) : props.toolButton
}

// 单选值
const radio = ref('')

// 表格多选 Hooks
const { selectionChange, selectedList, selectedListIds, isSelected } = useSelection(props.rowKey)

// 表格操作 Hooks
const {
  tableData,
  pageable,
  searchParam,
  searchInitParam,
  getTableList,
  search,
  reset,
  handleSizeChange,
  handleCurrentChange,
  updatedPageable,
  totalParam,
  updatedTotalParam
} = useTable(
  props.requestApi,
  props.initParam,
  props.pagination,
  props.dataCallback,
  props.requestError,
  props.pageConfig,
  props.resultConfig,
  checkClear
)

const actived = ref(true)

onActivated(() => {
  actived.value = true
})

onDeactivated(() => {
  actived.value = false
})

// const [actived] = useActivationHook()
watch(
  () => ({
    areaCode: allStore.useStores.areaCode,
    franchiseeId: allStore.useStores.franchiseeId
  }),
  () => {
    if (actived.value && props.autoWatch) {
      // 延时执行，放在其他修改操作最后面
      setTimeout(() => {
        search()
        checkClear()
      }, 10)
    }
  },
  { deep: true }
)

// 清空选中数据列表
const clearSelection = () => tableRef.value!.clearSelection()

function checkClear() {
  if (props.autoClearSelect) {
    clearSelection()
  }
}

// 初始化表格数据 && 拖拽排序
onMounted(() => {
  dragSort()
  updatedPageable(props.pageable)

  // 如果设置了默认排序，则添加到搜索参数中
  if (props.defaultSort && props.defaultSort.prop) {
    const propKey = props.sortConfig?.prop || 'prop'
    const orderKey = props.sortConfig?.order || 'order'
    searchParam.value[propKey] = props.defaultSort.prop
    searchParam.value[orderKey] = props.defaultSort.order
    updatedTotalParam() // 更新总参数
  }

  props.requestAuto && _search()
  props.data && (pageable.value.total = props.data.length)
})

// 处理表格数据
const processTableData = computed(() => {
  if (!props.data) return tableData.value
  if (!props.pagination) return props.data
  return props.data.slice((pageable.value.pageNum - 1)
    * pageable.value.pageSize, pageable.value.pageSize * pageable.value.pageNum)
})

// 监听页面 initParam 改化，重新获取表格数据
watch(
  () => props.initParam,
  () => {
    getTableList()
    checkClear()
  },
  { deep: true }
)

// 监听外部传入的pageable变化
watch(
  () => props.pageable,
  newPageable => {
    if (newPageable) {
      updatedPageable(newPageable)
    }
  },
  { deep: true }
)

// 接收 columns 并设置为响应式
// 使用computed来响应式监听props.columns的变化
const tableColumns = computed(() => props.columns)

// 扁平化 columns
const flatColumns = computed(() => flatColumnsFunc(tableColumns.value))

// 定义 enumMap 存储 enum 值（避免异步请求无法格式化单元格内容 || 无法填充搜索下拉选择）
const enumMap = ref(new Map<string, { [key: string]: any }[]>())
async function setEnumMap({ prop, enum: enumValue }: ColumnProps) {
  if (!enumValue) return

  // 如果当前 enumMap 存在相同的值 return
  if (enumMap.value.has(prop!) && (typeof enumValue === 'function' || enumMap.value.get(prop!) === enumValue)) return

  // 当前 enum 为静态数据，则直接存储到 enumMap
  if (typeof enumValue !== 'function') return enumMap.value.set(prop!, unref(enumValue!))

  // 为了防止接口执行慢，而存储慢，导致重复请求，所以预先存储为[]，接口返回后再二次存储
  enumMap.value.set(prop!, [])

  // 当前 enum 为后台数据需要请求数据，则调用该请求接口，并存储到 enumMap
  const { data } = await enumValue()
  enumMap.value.set(prop!, data)
}

// 注入 enumMap
provide('enumMap', enumMap)

// 扁平化 columns 的方法
function flatColumnsFunc(columns: ColumnProps[], flatArr: ColumnProps[] = []) {
  columns.forEach(async col => {
    if (col._children?.length) flatArr.push(...flatColumnsFunc(col._children))
    flatArr.push(col)

    // column 添加默认 isShow && isSetting && isFilterEnum 属性值
    col.isShow = col.isShow ?? true
    col.isSetting = col.isSetting ?? true
    col.isFilterEnum = col.isFilterEnum ?? true

    // 设置 enumMap
    await setEnumMap(col)
  })
  return flatArr.filter(item => !item._children?.length)
}

// 过滤需要搜索的配置项 && 排序
const searchColumns = computed(() => {
  return flatColumns.value?.filter(item => item.search?.el || item.search?.render)
    .sort((a, b) => a.search!.order! - b.search!.order!)
})

// 设置 搜索表单默认排序 && 搜索表单项的默认值
searchColumns.value?.forEach((column, index) => {
  column.search!.order = column.search?.order ?? index + 2
  const key = column.search?.key ?? handleProp(column.prop!)
  const defaultValue = column.search?.defaultValue
  if (defaultValue !== undefined && defaultValue !== null) {
    searchParam.value[key] = defaultValue
    searchInitParam.value[key] = defaultValue
  }
})

// 列设置 ==> 需要过滤掉不需要设置的列
const colRef = ref()
const colSetting = tableColumns.value!.filter(item => {
  const { type, prop, isSetting } = item
  return !columnTypes.includes(type!) && prop !== 'operation' && isSetting
})
const openColSetting = () => colRef.value.openColSetting()

function _search() {
  search()
  checkClear()
  emit('search', JSON.parse(JSON.stringify(searchParam.value)))
}

function _reset(params?: any) {
  if (props.customReset) {
    props.customReset(params)
  } else {
    reset(params)
  }
  checkClear()
  emit('reset', JSON.parse(JSON.stringify(searchParam.value)))
}

// 处理表格排序变化
function handleSortChange(sortInfo: { column: any, prop: string, order: string }) {
  // 确保排序配置存在
  const propKey = props.sortConfig?.prop || 'prop'
  const orderKey = props.sortConfig?.order || 'order'

  // 将排序信息添加到搜索参数中
  if (sortInfo.prop && sortInfo.order) {
    searchParam.value[propKey] = sortInfo.prop
    searchParam.value[orderKey] = sortInfo.order
  } else {
    // 如果取消排序，则删除排序参数
    delete searchParam.value[propKey]
    delete searchParam.value[orderKey]
  }

  // 触发排序变化事件
  emit('sortChange', sortInfo)

  // 根据配置决定是否自动触发搜索
  if (props.autoSortSearch) {
    // 更新总参数，确保排序参数被包含
    updatedTotalParam()
    getTableList()
  }
}

// 表格拖拽排序
function dragSort() {
  const tbody = document.querySelector(`#${uuid.value} tbody`) as HTMLElement
  Sortable.create(tbody, {
    handle: '.move',
    animation: 300,
    onEnd({ newIndex, oldIndex }) {
      const [removedItem] = processTableData.value.splice(oldIndex!, 1)
      processTableData.value.splice(newIndex!, 0, removedItem)
      emit('dragSort', { newIndex, oldIndex })
    }
  })
}

/**
 * @description 设置当前页码
 * @param {number} pageNum 页码
 * @param {boolean} doSearch 是否执行搜索
 */
function setCurrentPage(pageNum: number, doSearch: boolean = true) {
  pageable.value.pageNum = pageNum
  if (doSearch) {
    getTableList()
  }
}

/**
 * @description 设置每页显示条数
 * @param {number} pageSize 每页条数
 * @param {boolean} doSearch 是否执行搜索
 */
function setPageSize(pageSize: number, doSearch: boolean = true) {
  pageable.value.pageSize = pageSize
  if (doSearch) {
    getTableList()
  }
}

/**
 * @description 设置分页参数
 * @param {object} pagination 分页参数对象 { pageNum, pageSize, total }
 * @param {boolean} doSearch 是否执行搜索
 */
function setPagination(pagination: { pageNum?: number, pageSize?: number, total?: number }, doSearch: boolean = true) {
  if (pagination.pageNum !== undefined) {
    pageable.value.pageNum = pagination.pageNum
  }
  if (pagination.pageSize !== undefined) {
    pageable.value.pageSize = pagination.pageSize
  }
  if (pagination.total !== undefined) {
    pageable.value.total = pagination.total
  }
  if (doSearch) {
    getTableList()
  }
}

// 暴露给父组件的参数和方法 (外部需要什么，都可以从这里暴露出去)
defineExpose({
  element: tableRef,
  tableData: processTableData,
  radio,
  pageable,
  searchParam,
  searchInitParam,
  isSelected,
  selectedList,
  selectedListIds,
  uuid,
  totalParam,

  // 下面为 function
  getTableList,
  search,
  reset,
  handleSizeChange,
  handleCurrentChange,
  clearSelection,
  enumMap,
  setCurrentPage,
  setPageSize,
  setPagination
})
</script>
