<template>
  <div class="app-container basic-form-one-line">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="地区名称" prop="areaName">
        <el-input v-model="queryParams.areaName" placeholder="请输入地区名称" clearable @keyup.enter="handleQuery" style="width: 150px" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="地区状态" clearable filterable style="width: 100px">
          <el-option label="正常" value="0" />
          <el-option label="停用" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :icon="Search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button :icon="Refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="info" plain icon="el-icon-sort" size="mini" @click="toggleExpandAll">展开/折叠</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-if="refreshTable" v-loading="loading" :data="areaList" row-key="id" :default-expand-all="isExpandAll" :tree-props="{children: 'children', hasChildren: 'hasChildren'}">
      <el-table-column label="地区名称" prop="areaName" min-width="200"></el-table-column>
      <el-table-column label="层级" prop="level" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.level === 1">国家/地区</el-tag>
          <el-tag v-else-if="scope.row.level === 2" type="success">省/州</el-tag>
          <el-tag v-else-if="scope.row.level === 3" type="warning">市</el-tag>
          <el-tag v-else type="info">超出三级</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="显示顺序" prop="sortOrder" width="100"></el-table-column>
      <el-table-column label="状态" prop="status" width="80">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remark" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="180">
        <template #default="scope">
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button size="mini" type="text" icon="el-icon-plus" @click="handleAdd(scope.row)">新增下级</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)" style="color: #F20000;">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改地区对话框 -->
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="上级地区" prop="parentId">
          <el-tree-select v-model="form.parentId" :data="areaOptions" :props="{value: 'id', label: 'areaName', children: 'children'}" value-key="id" placeholder="选择上级地区（顶级=国家/地区）" check-strictly filterable :render-after-expand="false" style="width: 100%" />
        </el-form-item>
        <el-form-item label="层级预览">
          <el-tag :type="levelPreview.type">{{ levelPreview.text }}</el-tag>
        </el-form-item>
        <el-form-item label="地区名称" prop="areaName">
          <el-input v-model="form.areaName" placeholder="请输入地区名称（如：中国、日本、广东省、广州市）" maxlength="50" />
        </el-form-item>
        <el-form-item label="显示顺序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" controls-position="right" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio label="0">正常</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" maxlength="500" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" size="small">确 定</el-button>
          <el-button @click="cancel" size="small">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style>
.basic-form-one-line .el-form-item__label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { parseTime } from '@/utils/ruoyi'
import { listArea, areaTreeselect, getArea, addArea, updateArea, delArea, checkAreaNameUnique } from '@/api/wms/wmsArea'

const queryFormRef = ref(null)
const formRef = ref(null)
const loading = ref(true)
const showSearch = ref(true)
const areaList = ref([])
const areaOptions = ref([])
const isExpandAll = ref(false)
const refreshTable = ref(true)
const title = ref('')
const open = ref(false)

const queryParams = reactive({ areaName: '', status: '' })
const form = reactive({ id: undefined, areaName: '', parentId: 0, sortOrder: 0, status: '0', remark: '' })
const rules = reactive({
  areaName: [
    { required: true, message: '地区名称不能为空', trigger: 'blur' },
    {
      validator: async (rule, value, callback) => {
        if (!value) return callback()
        try {
          const res = await checkAreaNameUnique(value, form.parentId || 0, form.id)
          if (!res.data) {
            callback(new Error('该父级下已存在相同名称的地区'))
          } else {
            callback()
          }
        } catch (e) { callback() }
      },
      trigger: 'blur'
    }
  ]
})

onMounted(() => { getList() })

const getList = async () => {
  loading.value = true
  try {
    const response = await areaTreeselect()
    areaList.value = response.data || []
    areaOptions.value = [{ id: 0, areaName: '顶级（国家/地区）', children: response.data || [] }]
  } catch (error) { console.error(error) }
  finally { loading.value = false }
}

const toggleExpandAll = () => {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  setTimeout(() => { refreshTable.value = true }, 100)
}

const handleQuery = () => { getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }

const cancel = () => { open.value = false; reset() }
const reset = () => {
  form.id = undefined
  form.areaName = ''
  form.parentId = 0
  form.sortOrder = 0
  form.status = '0'
  form.remark = ''
  formRef.value?.clearValidate()
}

const findAreaNodeById = (nodes, targetId) => {
  if (!nodes || targetId === undefined || targetId === null) return null
  for (const node of nodes) {
    if (node.id === targetId) return node
    if (node.children && node.children.length) {
      const child = findAreaNodeById(node.children, targetId)
      if (child) return child
    }
  }
  return null
}

const getNextLevelByParentId = (parentId) => {
  if (!parentId || parentId === 0) return 1
  const parent = findAreaNodeById(areaOptions.value, parentId)
  const parentLevel = parent?.level || 1
  return parentLevel + 1
}

const levelPreview = computed(() => {
  const nextLevel = getNextLevelByParentId(form.parentId)
  if (nextLevel === 1) {
    return { text: '将创建：国家/地区（第1级）', type: 'primary' }
  }
  if (nextLevel === 2) {
    return { text: '将创建：省/州（第2级）', type: 'success' }
  }
  if (nextLevel === 3) {
    return { text: '将创建：市（第3级）', type: 'warning' }
  }
  return { text: '当前父级将导致超过三级，不允许保存', type: 'danger' }
})

const handleAdd = (row) => {
  reset()
  if (row && row.id) {
    form.parentId = row.id
  } else {
    form.parentId = 0
  }
  open.value = true
  title.value = '添加地区'
}

const handleUpdate = async (row) => {
  reset()
  const response = await getArea(row.id)
  Object.assign(form, response.data)
  open.value = true
  title.value = '修改地区'
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      const nextLevel = getNextLevelByParentId(form.parentId)
      if (nextLevel > 3) {
        ElMessage.error('地区最多支持三级：国家/地区 -> 省/州 -> 市')
        return
      }
      // 验证地区是否已存在
      if (form.parentId && form.parentId !== 0) {
        const parent = findAreaNodeById(areaOptions.value, form.parentId)
        if (parent) {
          // 检查同层级是否有重复名称
          const siblings = parent.children || []
          const exists = siblings.some(s => s.areaName === form.areaName && s.id !== form.id)
          if (exists) {
            ElMessage.error('同层级下已存在相同名称的地区')
            return
          }
        }
      }
      try {
        if (form.id != undefined) {
          // 检查是否选择自己作为父节点
          if (form.id === form.parentId) {
            ElMessage.error('不能选择自己作为上级地区')
            return
          }
          await updateArea(form)
          ElMessage.success('修改成功')
        } else {
          await addArea(form)
          ElMessage.success('新增成功')
        }
        open.value = false
        getList()
      } catch (error) { console.error(error) }
    }
  })
}

const handleDelete = (row) => {
  const ids = [row.id]
  ElMessageBox.confirm('是否确认删除地区"' + row.areaName + '"？若存在下级地区将无法删除', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await delArea(ids)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      console.error(error)
      ElMessage.error('删除失败，该地区可能存在下级地区')
    }
  }).catch(() => {})
}

const handleStatusChange = async (row) => {
  const text = row.status === '0' ? '启用' : '停用'
  try {
    await updateArea(row)
    ElMessage.success(text + '成功')
  } catch (error) {
    row.status = row.status === '0' ? '1' : '0'
  }
}
</script>