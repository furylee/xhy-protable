import type { App } from 'vue'
import ProTable from './components/ProTable.vue'

export { ProTable }

export default {
  install(app: App) {
    app.component('ProTable', ProTable)
  }
}
