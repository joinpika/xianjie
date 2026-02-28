<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" size="small" :inline="true" v-show="showSearch">
      <el-form-item label="角色名称" prop="roleName">
        <el-input v-model="queryParams.roleName" placeholder="请输入角色名称" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" size="small" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" size="small" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-show="checkType === 'multiple'" ref="dataTableRef" v-loading="loading" :data="roleList"
      @selection-change="handleMultipleRoleSelect">
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column label="角色编号" prop="roleId" width="120" />
      <el-table-column label="角色名称" prop="roleName" :show-overflow-tooltip="true" width="150" />
      <el-table-column label="权限字符" prop="roleKey" :show-overflow-tooltip="true" width="150" />
      <el-table-column label="显示顺序" prop="roleSort" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <el-table v-show="checkType === 'single'" v-loading="loading" :data="roleList"
      @current-change="handleSingleRoleSelect">
      <el-table-column width="55" align="center">
        <template #default="scope">
          <el-radio v-model="radioSelected" :label="scope.row.roleId">{{ '' }}</el-radio>
        </template>
      </el-table-column>
      <el-table-column label="角色编号" prop="roleId" width="120" />
      <el-table-column label="角色名称" prop="roleName" :show-overflow-tooltip="true" width="150" />
      <el-table-column label="权限字符" prop="roleKey" :show-overflow-tooltip="true" width="150" />
      <el-table-column label="显示顺序" prop="roleSort" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page-sizes="[5, 10]" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, nextTick } from "vue"
import { listRole } from "@/api/system/role"

const props = defineProps({
  selectValues: {
    type: [Number, String, Array],
    default: null
  },
  checkType: {
    type: String,
    default: 'multiple'
  }
})

const emit = defineEmits(['handleRoleSelect'])

const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const roleList = ref([])
const radioSelected = ref(0)
const selectRoleList = ref([])

const dataTableRef = ref(null)
const queryFormRef = ref(null)

const queryParams = reactive({
  pageNum: 1,
  pageSize: 5,
  roleName: undefined,
  roleKey: undefined,
  status: undefined
})

watch(() => props.selectValues, (newVal) => {
  if (newVal !== null && newVal !== undefined && newVal !== '') {
    if (typeof newVal === 'number' || typeof newVal === 'string') {
      radioSelected.value = newVal
    } else {
      selectRoleList.value = Array.isArray(newVal) ? newVal : String(newVal).split(',')
    }
  }
}, { immediate: true })

watch(roleList, (newVal) => {
  if (newVal && newVal.length > 0 && selectRoleList.value.length > 0) {
    nextTick(() => {
      dataTableRef.value?.clearSelection()
      selectRoleList.value.forEach(key => {
        const row = newVal.find(item => String(key) === String(item.roleId))
        if (row) {
          dataTableRef.value?.toggleRowSelection(row, true)
        }
      })
    })
  }
})

onMounted(() => {
  getList()
})

const getList = () => {
  loading.value = true
  listRole(queryParams).then(response => {
    roleList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

const handleMultipleRoleSelect = (selection) => {
  const idList = selection.map(item => item.roleId)
  const nameList = selection.map(item => item.roleName)
  emit('handleRoleSelect', idList.join(','), nameList.join(','))
}

const handleSingleRoleSelect = (selection) => {
  if (selection) {
    radioSelected.value = selection.roleId
    emit('handleRoleSelect', String(radioSelected.value), selection.roleName)
  }
}

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

const resetQuery = () => {
  queryParams.roleName = undefined
  handleQuery()
}
</script>
<style>
/*隐藏radio展示的label及本身自带的样式*/
/*.el-radio__label{*/
/*  display:none;*/
/*}*/
</style>
