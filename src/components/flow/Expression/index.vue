<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入表达式名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" size="small" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" size="small" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="expressionList" @current-change="handleSingleExpSelect">
      <el-table-column width="55" align="center">
        <template #default="scope">
          <el-radio v-model="radioSelected" :label="scope.row.id">{{ '' }}</el-radio>
        </template>
      </el-table-column>
      <el-table-column label="名称" align="center" prop="name" />
      <el-table-column label="表达式内容" align="center" prop="expression" />
      <el-table-column label="表达式类型" align="center" prop="dataType">
        <template #default="scope">
          <dict-tag :options="exp_data_type" :value="scope.row.dataType" />
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page-sizes="[5, 10]" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, getCurrentInstance } from "vue"
import { listExpression } from "@/api/flowable/expression"

const props = defineProps({
  selectValues: {
    type: [Number, String],
    default: null
  }
})

const emit = defineEmits(['handleSingleExpSelect'])
const { proxy } = getCurrentInstance()
const { sys_common_status, exp_data_type } = proxy.useDict('sys_common_status', 'exp_data_type')

const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const expressionList = ref([])
const radioSelected = ref(null)

const queryFormRef = ref(null)

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: null,
  expression: null,
  status: null,
})

watch(() => props.selectValues, (newVal) => {
  if (newVal !== null && newVal !== undefined && newVal !== '') {
    radioSelected.value = newVal
  }
}, { immediate: true })

onMounted(() => {
  getList()
})

const getList = () => {
  loading.value = true
  listExpression(queryParams).then(response => {
    expressionList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

const resetQuery = () => {
  proxy.resetForm("queryFormRef")
  handleQuery()
}

const handleSingleExpSelect = (selection) => {
  if (selection) {
    radioSelected.value = selection.id
    emit('handleSingleExpSelect', selection)
  }
}
</script>
