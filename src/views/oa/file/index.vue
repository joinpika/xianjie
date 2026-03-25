<template>
  <div class="app-container">
    <el-form v-show="showSearch" ref="queryForm" :model="queryParams" :inline="true">
      <el-form-item label="目录名称" prop="catalogName">
        <el-input v-model="queryParams.catalogName" placeholder="请输入目录名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :icon="Search"  @click="handleQuery">搜索</el-button>
        <el-button :icon="Refresh"  @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button v-hasPermi="['system:dept:add']" type="primary" plain :icon="Plus" 
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="info" plain :icon="Sort"  @click="toggleExpandAll">展开/折叠</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getFileTree" />
    </el-row>

    <el-table v-if="refreshTable" v-loading="loading" :data="deptList" row-key="id" :default-expand-all="isExpandAll"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" min-height="600">
      <el-table-column prop="catalogName" label="目录名称" />
      <el-table-column prop="remark" label="备注" />
      <el-table-column label="创建时间" align="center" prop="createTime">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button v-hasPermi="['system:dept:edit']" size="small" type="primary" link :icon="Edit"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button v-hasPermi="['system:dept:add']" size="small" type="primary" link :icon="Plus"
            @click="handleAdd(scope.row)">新增</el-button>
          <el-button v-if="scope.row.parentId != 0" v-hasPermi="['system:dept:remove']" size="small" type="danger" link
            :icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改部门对话框 -->
    <el-dialog :title="title" v-model="open" width="800px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="150px">
        <el-row>
          <el-col v-if="form.parentId !== 0" :span="24">
            <el-form-item label="上级目录" prop="parentId">
              <el-tree-select v-model="form.parentId" :data="deptOptions"
                :props="{ value: 'id', label: 'catalogName', children: 'children' }" value-key="id" placeholder="选择上级目录"
                check-strictly filterable style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="目录名称" prop="catalogName">
              <el-input v-model="form.catalogName" placeholder="请输入目录名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="文件目录管理权限：" prop="hasManagePermRoleIds">
              <el-select v-model="form.hasManagePermRoleIds" style="width: 100%" multiple placeholder="请选择创建者">
                <el-option v-for="item in roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件目录查看权限：" prop="hasViewPermRoleIds">
              <el-select v-model="form.hasViewPermRoleIds" style="width: 100%" multiple placeholder="请选择创建者">
                <el-option v-for="item in roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" placeholder="请输入备注" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Sort, Edit, Delete } from '@element-plus/icons-vue'
// import { Treeselect } from 'vue3-treeselect'
// import 'vue3-treeselect/dist/vue3-treeselect.css'
import RightToolbar from '@/components/RightToolbar'
import { listRole } from '@/file/index.js'
import {
  listBusFileCatalog,
  getBusFileCatalog,
  addBusFileCatalog,
  updateBusFileCatalog,
  delBusFileCatalog,
  listBusFileTreeFa
} from '@/file/busFileCatalog.js'

// 响应式数据
const loading = ref(true)
const showSearch = ref(true)
const deptList = ref([])
const deptOptions = ref([])
const roleList = ref([])
const title = ref('')
const open = ref(false)
const isExpandAll = ref(true)
const refreshTable = ref(true)

// 表单引用
const queryForm = ref(null)
const formRef = ref(null)

// 查询参数
const queryParams = reactive({
  catalogName: undefined,
  status: undefined
})

// 表单参数
const form = reactive({
  id: undefined,
  parentId: undefined,
  catalogName: undefined,
  orderNum: undefined,
  leader: undefined,
  phone: undefined,
  email: undefined,
  status: "0",
  hasManagePermRoleIds: [],
  hasViewPermRoleIds: [],
  remark: undefined,
})

// 表单校验
const rules = reactive({
  parentId: [
    { required: true, message: "上级部门不能为空", trigger: "blur" },
  ],
  catalogName: [
    { required: true, message: "部门名称不能为空", trigger: "blur" },
  ],
  orderNum: [
    { required: true, message: "显示排序不能为空", trigger: "blur" },
  ],
  hasManagePermRoleIds: [
    { required: true, message: '请选择文件目录管理权限', trigger: 'blur' }
  ],
  hasViewPermRoleIds: [
    { required: true, message: '请选择文件目录查看权限', trigger: 'blur' }
  ],
})

// 获取权限列表
const getRoleList = async () => {
  try {
    const res = await listRole()
    if (res.code === 200) {
      roleList.value = res.data
      console.log('roleList', roleList.value)
    }
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  }
}

// 查询三级目录结构
const getFileTree = async () => {
  loading.value = true
  try {
    const response = await listBusFileCatalog(queryParams)
    const treeData = handleTree(response.data, "id")
    deptList.value = treeData
    deptOptions.value = treeData
  } finally {
    loading.value = false
  }
}


// 转换部门数据结构
const normalizer = (node) => {
  if (node.children && !node.children.length) {
    delete node.children
  }
  return {
    id: node.id,
    label: node.catalogName,
    children: node.children,
  }
}

// 取消按钮
const cancel = () => {
  open.value = false
  reset()
}

// 表单重置
const reset = () => {
  Object.assign(form, {
    id: undefined,
    parentId: undefined,
    catalogName: undefined,
    orderNum: undefined,
    leader: undefined,
    phone: undefined,
    email: undefined,
    status: "0",
    hasManagePermRoleIds: [],
    hasViewPermRoleIds: [],
    remark: undefined,
  })
  nextTick(() => {
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  })
}

// 搜索按钮操作
const handleQuery = () => {
  getFileTree()
}

// 重置按钮操作
const resetQuery = () => {
  if (queryForm.value) {
    queryForm.value.resetFields()
  }
  handleQuery()
}

// 新增按钮操作
const handleAdd = async (row) => {
  reset()
  if (row != undefined) {
    form.parentId = row.id
  }
  open.value = true
  title.value = "添加目录"

  try {
    const response = await listBusFileTreeFa()
    deptOptions.value = handleTree(response.data, "id")
  } catch (error) {
    ElMessage.error('获取目录树失败')
  }
}

// 展开/折叠操作
const toggleExpandAll = () => {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  nextTick(() => {
    refreshTable.value = true
  })
}

const parseRoleIds = (val) => {
  if (Array.isArray(val)) return val
  if (typeof val === 'string' && val.trim() !== '') return val.split(',').map(Number)
  return []
}

// 修改按钮操作
const handleUpdate = async (row) => {
  reset()

  Object.assign(form, {
    ...row,
    hasManagePermRoleIds: row.hasManagePermRoleIds || [],
    hasViewPermRoleIds: row.hasViewPermRoleIds || []
  })

  open.value = true
  title.value = "修改目录"
   try {
    const response = await listBusFileTreeFa()
    const treeData = handleTree(response.data, "id")
    // 过滤掉当前节点及其子节点，防止选择自己或子孙节点造成循环
    deptOptions.value = filterTree(treeData, row.id)
  } catch (error) {
    ElMessage.error('获取目录树失败')
  }
}
// 过滤树形结构，排除指定id的节点及其子节点
const filterTree = (tree, excludeId) => {
  if (!Array.isArray(tree)) return []
  
  return tree.filter(node => {
    // 排除当前节点
    if (node.id === excludeId) return false
    
    // 递归过滤子节点
    if (node.children && node.children.length > 0) {
      node.children = filterTree(node.children, excludeId)
    }
    return true
  })
}
// 提交按钮
const submitForm = () => {
  if (!formRef.value) return

  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.id != undefined) {
          await updateBusFileCatalog(form)
          ElMessage.success("修改成功")
        } else {
          await addBusFileCatalog(form)
          ElMessage.success("新增成功")
        }
        open.value = false
        getFileTree()
      } catch (error) {
        ElMessage.error("操作失败")
      }
    }
  })
}

// 删除按钮操作
const handleDelete = (row) => {
  ElMessageBox.confirm(`是否确认删除名称为"${row.catalogName}"的数据项？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await delBusFileCatalog(row.id)
        getFileTree()
        ElMessage.success("删除成功")
      } catch (error) {
        ElMessage.error("删除失败")
      }
    })
    .catch(() => { })
}

// 处理树形结构，支持原始扁平结构及自动移除空节点
const handleTree = (data, idField = 'id', parentIdField = 'parentId', childrenField = 'children') => {
  if (!Array.isArray(data)) return []

  const isAlreadyTree = data.some(item => item[childrenField] && item[childrenField].length > 0)
  const cleanEmptyChildren = (list) => {
    return list.map(item => {
      const newItem = { ...item }
      if (newItem[childrenField] && newItem[childrenField].length === 0) {
        delete newItem[childrenField]
      } else if (newItem[childrenField] && newItem[childrenField].length > 0) {
        newItem[childrenField] = cleanEmptyChildren(newItem[childrenField])
      }
      return newItem
    })
  }

  if (isAlreadyTree) {
    return cleanEmptyChildren(data)
  }

  const tree = []
  const map = {}

  data.forEach(item => {
    map[item[idField]] = { ...item }
    if (map[item[idField]][childrenField] && map[item[idField]][childrenField].length === 0) {
      delete map[item[idField]][childrenField]
    }
  })

  data.forEach(item => {
    const parent = map[item[parentIdField]]
    if (parent) {
      if (!parent[childrenField]) parent[childrenField] = []
      parent[childrenField].push(map[item[idField]])
    } else {
      tree.push(map[item[idField]])
    }
  })

  return tree
}

// 初始化
onMounted(() => {
  getFileTree()
  getRoleList()
})
</script>