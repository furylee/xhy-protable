import type { Table } from './interface'
import type { ProTableProps } from '@/components/ProTable/index.vue'
import { computed, reactive, toRefs } from 'vue'
import allStore from '@/utils/ezStore'

/**
 * @description table 页面操作方法封装
 * @param {Function} api 获取表格数据 api 方法 (必传)
 * @param {object} initParam 获取数据初始化参数 (非必传，默认为{})
 * @param {boolean} isPageable 是否有分页 (非必传，默认为true)
 * @param {Function} dataCallBack 对后台返回的数据进行处理的方法 (非必传)
 * @param requestError
 * @param {pageConfig} pageConfig 自定义分页参数key (非必传，默认为{pageNum: 'page', pageSize: 'pageSize', total: 'totalItemsCount'})
 * @param resultConfig
 */
export function useTable(
  api?: (params: any) => Promise<any>,
  initParam: object = {},
  isPageable: boolean = true,
  dataCallBack?: (data: any) => any,
  requestError?: (error: any) => void,
  pageConfig: ProTableProps['pageConfig'] = {},
  resultConfig: ProTableProps['resultConfig'] = {},
  checkClear?: () => void
): any {
  const state = reactive<Table.StateProps>({
    // 表格数据
    tableData: [],
    // 分页数据
    pageable: {
      // 当前页数
      pageNum: 1,
      // 每页显示条数
      pageSize: 10,
      // 总条数
      total: 0
    },
    // 查询参数(只包括查询)
    searchParam: {},
    // 初始化默认的查询参数
    searchInitParam: {},
    // 总参数(包含分页和查询参数)
    totalParam: {}
  })

  /**
   * @description 分页查询参数(只包括分页和表格字段排序,其他排序方式可自行配置)
   */
  const pageParam = computed({
    get: () => {
      const _pageConfig = Object.assign(
        {
          pageNum: 'page',
          pageSize: 'pageSize',
          total: 'totalItemsCount'
        },
        pageConfig
      )
      const { pageNum: num = 'pageNum', pageSize: size = 'pageSize' } = <NonNullable<ProTableProps['pageConfig']>>(
        _pageConfig
      )
      return {
        [num]: state.pageable.pageNum,
        [size]: state.pageable.pageSize
      }
    },
    set: (newVal: any) => {
      console.log('我是分页更新之后的值', newVal)
    }
  })

  /**
   * @description 获取表格数据
   * @return void
   */
  const getTableList = async (): Promise<void> => {
    if (!api) return
    try {
      // 先把初始化参数和分页参数放到总参数里面
      Object.assign(state.totalParam, initParam, isPageable ? pageParam.value : {})
      const _resultConfig = Object.assign(
        {
          pageNum: 'page',
          pageSize: 'totalPages',
          total: 'totalItemsCount',
          data: 'items',
          result: 'result'
        },
        resultConfig
      )
      const globalData = {
        areaCode: allStore.useStores.areaCode
        // franchiseeId: allStore.useStores.franchiseeId
        // orgId: allStore.useStores.franchiseeId
      }
      let { [_resultConfig.result]: data } = await api({ ...globalData, ...state.searchInitParam, ...state.totalParam })
      checkClear && checkClear()
      dataCallBack && (data = dataCallBack(data))
      state.tableData = isPageable ? data[_resultConfig.data] || [] : data || []
      // 解构后台返回的分页数据 (如果有分页更新分页信息)
      if (isPageable) {
        state.pageable.total = data[_resultConfig.total]
      }
    } catch (error) {
      console.error(error)
      requestError && requestError(error)
    }
  }

  /**
   * @description 更新查询参数
   * @return void
   */
  const updatedTotalParam = (): void => {
    state.totalParam = {}
    // 处理查询参数，可以给查询参数加自定义前缀操作
    const nowSearchParam: Table.StateProps['searchParam'] = {}
    // 防止手动清空输入框携带参数（这里可以自定义查询参数前缀）
    for (const key in state.searchParam) {
      // 某些情况下参数为 false/0 也应该携带参数
      // TODO 可能会存在{},select设置object value
      if (state.searchParam[key] || state.searchParam[key] === false
        || state.searchParam[key] === 0 || state.searchParam[key] === null) {
        nowSearchParam[key] = state.searchParam[key]
      }
    }
    Object.assign(state.totalParam, nowSearchParam)
  }

  /**
   * @description 表格数据查询
   * @return void
   */
  const search = (): void => {
    state.pageable.pageNum = 1
    updatedTotalParam()
    getTableList()
  }

  /**
   * @description 表格数据重置
   * @param {object} params 重置参数
   * @return void
   */
  const reset = (params?: any): void => {
    state.pageable.pageNum = 1
    // 重置搜索表单的时，如果有默认搜索参数，则重置默认的搜索参数
    state.searchParam = { ...state.searchInitParam, ...params }
    updatedTotalParam()
    getTableList()
  }

  /**
   * @description 每页条数改变
   * @param {number} val 当前条数
   * @return void
   */
  const handleSizeChange = (val: number): void => {
    state.pageable.pageNum = 1
    state.pageable.pageSize = val
    getTableList()
  }

  /**
   * @description 当前页改变
   * @param {number} val 当前页
   * @return void
   */
  const handleCurrentChange = (val: number): void => {
    state.pageable.pageNum = val
    getTableList()
  }

  /**
   * @description 初始化更新分页数据
   * @param {object} pageable 分页数据
   * @return void
   */
  const updatedPageable = (pageable?: ProTableProps['pageable']): void => {
    state.pageable.pageNum = pageable?.pageNum ?? 1
    state.pageable.pageSize = pageable?.pageSize ?? 10
    state.pageable.total = pageable?.total ?? 0
  }

  return {
    ...toRefs(state),
    getTableList,
    search,
    reset,
    handleSizeChange,
    handleCurrentChange,
    updatedTotalParam,
    updatedPageable
  }
}
