<template>
  <!-- 列设置 -->
  <el-drawer
    v-model="drawerVisible"
    append-to="#col-setting"
    size="450px"
    title="列设置"
    destroy-on-close
  >
    <div class="table-main">
      <el-table
        :border="true"
        :data="colSetting"
        :tree-props="{ children: '_children' }"
        default-expand-all
        row-key="prop"
      >
        <el-table-column align="center" label="列名" prop="label" />
        <el-table-column align="center" label="显示" prop="isShow">
          <template #header>
            <el-space align="center">
              <span>显示</span>
              <el-switch v-model="isShowAll" />
            </el-space>
          </template>
          <template #default="{ row }">
            <el-switch v-model="row.isShow" />
          </template>
        </el-table-column>
        <el-table-column v-slot="scope" align="center" label="排序" prop="sortable">
          <el-switch v-model="scope.row.sortable" />
        </el-table-column>
        <template #empty>
          <div class="table-empty">
            <el-empty description="暂无可配置列" />
          </div>
        </template>
      </el-table>
    </div>
  </el-drawer>
</template>

<script lang="ts" name="ColSetting" setup>
import type { ColumnProps } from '@/components/ProTable/interface'

const props = defineProps<{ colSetting: ColumnProps[] }>()

const drawerVisible = ref<boolean>(false)
const isShowAll = ref<boolean>(false)

// 监听总开关变化
watch(isShowAll, newVal => {
  props.colSetting.forEach(col => {
    col.isShow = newVal
  })
})

// 监听所有列的显示状态
const allColumnsShown = computed(() => {
  return props.colSetting.every(col => col.isShow)
})

const allColumnsHidden = computed(() => {
  return props.colSetting.every(col => !col.isShow)
})

// 监听列的显示状态变化
watch(() => props.colSetting, () => {
  if (allColumnsShown.value) {
    isShowAll.value = true
  } else if (allColumnsHidden.value) {
    isShowAll.value = false
  }
}, { deep: true, immediate: true })

function openColSetting() {
  drawerVisible.value = true
}

defineExpose({
  openColSetting
})
</script>

<style lang="scss" scoped>
.cursor-move {
  cursor: move;
}
</style>
