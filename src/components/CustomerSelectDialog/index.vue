<template>
  <el-dialog :title="title" v-model="visibleInner" width="1100px" append-to-body destroy-on-close @open="onOpen">
    <el-form :inline="true" label-width="88px" @submit.prevent>
      <el-form-item label="客户名称">
        <el-input v-model="queryParams.customerName" placeholder="请输入内容" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="12">
      <el-col :span="5">
        <div class="head-container">
          <el-input v-model="areaTreeName" placeholder="区域筛选" clearable style="margin-bottom: 10px" />
        </div>
        <el-tree
          ref="areaTreeRef"
          :data="areaTreeOptions"
          :props="{ label: 'areaName', children: 'children' }"
          node-key="id"
          highlight-current
          :expand-on-click-node="false"
          :filter-node-method="filterNode"
          @node-click="handleNodeClick"
        />
      </el-col>
      <el-col :span="19">
        <el-table
          v-loading="loading"
          :data="rows"
          height="360px"
          @row-click="handleRowClick"
        >
          <el-table-column label="请选择" width="72" align="center" fixed="left">
            <template #default="{ row }">
              <el-checkbox
                :model-value="isRowSelected(row)"
                @change="() => toggleSelectRow(row)"
                @click.stop
              />
            </template>
          </el-table-column>
          <el-table-column label="客户名称" prop="customerName" min-width="140" show-overflow-tooltip />
          <el-table-column label="客户简称" prop="shortName" width="110" show-overflow-tooltip />
          <el-table-column label="客户编号" prop="customerCode" width="120" show-overflow-tooltip />
          <el-table-column label="客户类型" prop="customerTypeName" width="100" show-overflow-tooltip />
          <el-table-column label="业务员" prop="salesman" width="100" show-overflow-tooltip />
          <el-table-column label="地址" prop="address" min-width="160" show-overflow-tooltip />
          <el-table-column label="操作" width="88" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click.stop="openView(row)">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-col>
    </el-row>
    <template #footer>
      <el-button type="primary" @click="submit">提交</el-button>
      <el-button type="danger" @click="visibleInner = false">关闭</el-button>
    </template>

    <el-dialog v-model="viewDlg" title="客户详情" width="640px" append-to-body destroy-on-close>
      <el-skeleton v-if="viewLoading" :rows="6" animated />
      <el-descriptions v-else-if="viewDetail" :column="1" border>
        <el-descriptions-item label="客户名称">{{ viewDetail.customerName || '—' }}</el-descriptions-item>
        <el-descriptions-item label="客户简称">{{ viewDetail.shortName || '—' }}</el-descriptions-item>
        <el-descriptions-item label="客户编号">{{ viewDetail.customerCode || '—' }}</el-descriptions-item>
        <el-descriptions-item label="客户类型">{{ viewDetail.customerTypeName || '—' }}</el-descriptions-item>
        <el-descriptions-item label="业务员">{{ viewDetail.salesman || '—' }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ viewDetail.address || '—' }}</el-descriptions-item>
        <el-descriptions-item label="地区">{{ viewDetail.areaName || viewDetail.areaPath || '—' }}</el-descriptions-item>
        <el-descriptions-item label="允许发货">{{ viewDetail.isAllowShip === 1 ? '是' : '否' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { listCustomer, getCustomer } from '@/api/wms/customer'
import { areaTreeselect } from '@/api/wms/wmsArea'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '查询客户信息' }
})
const emit = defineEmits(['update:modelValue', 'confirm'])

const visibleInner = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

const loading = ref(false)
const rows = ref([])
const total = ref(0)
const selectedId = ref(null)
const selectedRow = ref(null)
const areaTreeName = ref('')
const areaTreeRef = ref(null)
const areaTreeOptions = ref([])
const viewDlg = ref(false)
const viewLoading = ref(false)
const viewDetail = ref(null)

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  customerName: '',
  status: '0',
  params: {}
})

watch(
  () => areaTreeName.value,
  (val) => areaTreeRef.value?.filter(val)
)

const normalizeAreaTreeNodes = (nodes = []) =>
  nodes.map((node) => ({
    ...node,
    id: node.id ?? node.areaId ?? node.value,
    areaName: node.areaName ?? node.label ?? '',
    children: node.children ? normalizeAreaTreeNodes(node.children) : []
  }))

const collectAreaIds = (node, result = []) => {
  const currentId = node?.id ?? node?.areaId ?? node?.value
  if (currentId !== undefined && currentId !== null && currentId !== '') result.push(currentId)
  ;(node?.children || []).forEach((child) => collectAreaIds(child, result))
  return result
}

const filterNode = (value, data) => {
  if (!value) return true
  return (data.areaName || '').includes(value)
}

const sameId = (a, b) => a !== undefined && b !== undefined && String(a) === String(b)

const isRowSelected = (row) => sameId(selectedId.value, row?.id)

const toggleSelectRow = (row) => {
  if (isRowSelected(row)) {
    selectedId.value = null
    selectedRow.value = null
  } else {
    selectedId.value = row.id
    selectedRow.value = row
  }
}

const handleNodeClick = (data) => {
  const areaIds = collectAreaIds(data)
  queryParams.params = { ...(queryParams.params || {}), areaIds: areaIds.join(',') }
  handleQuery()
}

const getList = async () => {
  loading.value = true
  try {
    const res = await listCustomer(queryParams)
    rows.value = res.rows || []
    total.value = res.total || 0
  } finally {
    loading.value = false
  }
}

const clearSelection = () => {
  selectedId.value = null
  selectedRow.value = null
}

const handleQuery = () => {
  queryParams.pageNum = 1
  clearSelection()
  getList()
}

const resetQuery = () => {
  queryParams.customerName = ''
  queryParams.params = {}
  queryParams.pageNum = 1
  clearSelection()
  areaTreeName.value = ''
  areaTreeRef.value?.setCurrentKey(null)
  getList()
}

const handleRowClick = (row) => {
  toggleSelectRow(row)
}

const onOpen = async () => {
  clearSelection()
  areaTreeName.value = ''
  try {
    const areaRes = await areaTreeselect()
    areaTreeOptions.value = normalizeAreaTreeNodes(areaRes.data || [])
  } catch (e) {
    console.error(e)
  }
  queryParams.customerName = ''
  queryParams.params = {}
  queryParams.pageNum = 1
  await nextTick()
  areaTreeRef.value?.setCurrentKey(null)
  getList()
}

const openView = async (row) => {
  if (!row?.id) return
  viewDetail.value = null
  viewDlg.value = true
  viewLoading.value = true
  try {
    const res = await getCustomer(row.id)
    viewDetail.value = res.data || null
  } catch (e) {
    console.error(e)
    viewDetail.value = { ...row }
  } finally {
    viewLoading.value = false
  }
}

/** 提交时拉取详情，保证 id、编码、简称等与后台一致，各业务页回填可靠 */
const submit = async () => {
  if (selectedId.value == null || selectedRow.value == null) {
    ElMessage.warning('请选择客户')
    return
  }
  try {
    const res = await getCustomer(selectedId.value)
    const detail = res.data
    if (detail) {
      emit('confirm', detail)
    } else {
      emit('confirm', selectedRow.value)
    }
    visibleInner.value = false
  } catch (e) {
    console.error(e)
    emit('confirm', selectedRow.value)
    visibleInner.value = false
  }
}
</script>
