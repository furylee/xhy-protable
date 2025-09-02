<template>
  <!-- 分页组件 -->
  <el-pagination
    :background="true"
    :current-page="pageable.pageNum"
    :page-size="pageable.pageSize"
    :page-sizes="pageSizes"
    :size="globalStore?.assemblySize ?? 'default'"
    :total="pageable.total"
    layout="total, sizes, prev, pager, next, jumper"
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  />
</template>

<script lang="ts" name="Pagination" setup>
import { useGlobalStore } from '@/stores/modules/global'

defineProps<PaginationProps>()

const globalStore = useGlobalStore()

interface Pageable {
  pageNum: number
  pageSize: number
  total: number
}

interface PaginationProps {
  pageable: Pageable
  handleSizeChange: (size: number) => void
  handleCurrentChange: (currentPage: number) => void
  pageSizes?: number[]
}
</script>
