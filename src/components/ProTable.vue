<template>
  <div class="xhy-protable">
    <el-table v-bind="$attrs" :data="dataSource">
      <slot />
    </el-table>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

export interface ProTableProps<Row = any> {
  data?: Row[]
}

const props = defineProps<ProTableProps>()

const dataSource = computed(() => props.data ?? [])
</script>

<style scoped>
.xhy-protable {
  width: 100%;
}
</style>
