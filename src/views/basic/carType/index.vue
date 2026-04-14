<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="规则编号" prop="factoryCode">
        <el-input v-model="queryParams.factoryCode" placeholder="请输入厂商编码" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="factoryName">
        <el-input v-model="queryParams.factoryName" placeholder="请输入厂商名称" clearable @keyup.enter="handleQuery" />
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
        <el-button type="success" plain icon="el-icon-edit" size="mini" :disabled="single"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="el-icon-delete" size="mini" :disabled="multiple"
          @click="handleDelete">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table ref="ownTableRef" v-loading="loading" :data="postList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="车型编码" align="center" prop="factoryCode" />
      <el-table-column label="汽车名称" align="center" prop="factoryName" />
      <el-table-column label="汽车种类" align="center" prop="factoryName" />
      <el-table-column label="汽车型号" align="center" prop="factoryAddress" />
      <el-table-column label="适配玻璃类型" align="center" prop="contactPerson" />
      <el-table-column label="录入日期" align="center" prop="contactPhone" />
      <el-table-column label="状态" align="center" prop="contactPhone" />
      <el-table-column label="备注" align="center" prop="contactPhone" />
      <el-table-column label="创建者" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ scope.row.createTime }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)"
            style="color: #F20000;">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 添加或修改岗位对话框 -->
    <el-dialog :title="title" v-model="open" width="1000px" append-to-body @close="cancel" style="padding: 30px 50px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" >
        <el-row :gutter="20">
          <el-col :span="8">
        <el-form-item label="车型编号" prop="factoryCode">
          <el-input v-model="form.factoryCode" placeholder="请输入车型编号" />
        </el-form-item>
        </el-col>
        <el-col :span="8">
        <el-form-item label="汽车名称" prop="factoryName">
          <el-input v-model="form.factoryName" placeholder="请输入汽车名称" />
        </el-form-item>
        </el-col>
        <el-col :span="8">
        <el-form-item label="汽车种类" prop="factoryAddress">
          <el-input v-model="form.factoryAddress" placeholder="请输入汽车种类" />
        </el-form-item>
        </el-col>
        </el-row>
        <el-row :gutter="20"> 
          <el-col :span="8">
            <el-form-item label="汽车型号" prop="factoryAddress">
          <el-input v-model="form.factoryAddress" placeholder="请输入汽车型号" />
        </el-form-item>
            </el-col>
             <el-col :span="8">
            <el-form-item label="适配玻璃类型" prop="factoryAddress">
          <el-input v-model="form.factoryAddress" placeholder="请输入适配玻璃类型" />
        </el-form-item>
            </el-col>
             <el-col :span="8">
            <el-form-item label="录入时间" prop="factoryAddress">
              <el-date-picker clearable v-model="form.factoryAddress" type="date" value-format="YYYY-MM-DD"
          placeholder="请选择录入时间" />
        </el-form-item>
            </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="factoryAddress">
          <el-input v-model="form.factoryAddress" placeholder="请输入备注" type="textarea" rows="2"/>
        </el-form-item>
            </el-col>
        </el-row>
        <!-- <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="form.contactPerson" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系方式" prop="contactPhone">
          <el-input v-model="form.contactPhone" placeholder="请输入联系方式" />
        </el-form-item> -->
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

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import {
  listPost,
  detailFactoryList,
  delFactoryPost,
  addFactoryPost,
  updateFactoryPost,
} from "@/api/material/raw"

// 表格和表单引用
const ownTableRef = ref(null)
const queryFormRef = ref(null)
const formRef = ref(null)

// 状态变量
const loading = ref(true)
const ids = ref([])
const codes = ref([])
const single = ref(true)
const multiple = ref(true)
const showSearch = ref(true)
const total = ref(0)
const postList = ref([])
const title = ref('')
const open = ref(false)
const selectedRow = ref([])

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  factoryCode: '',
  factoryName: ''
})

// 表单数据
const form = reactive({
  id: undefined,
  factoryCode: '',
  factoryName: '',
  factoryAddress: '',
  contactPerson: '',
  contactPhone: ''
})

// 表单校验规则
const rules = reactive({
  factoryCode: [
    { required: true, message: '厂商编码不能为空', trigger: 'blur' }
  ],
  factoryName: [
    { required: true, message: '厂商名称不能为空', trigger: 'blur' }
  ],
  factoryAddress: [
    { required: true, message: '厂商地址不能为空', trigger: 'blur' }
  ],
  contactPerson: [
    { required: false, message: '联系人不能为空', trigger: 'blur' }
  ],
  contactPhone: [
    { required: false, message: '联系方式不能为空', trigger: 'blur' }
  ]
})

// 初始化
onMounted(() => {
  getList()
})

/** 查询岗位列表 */
const getList = async () => {
  loading.value = true
  try {
    const response = await listPost(queryParams)
    postList.value = response.rows
    total.value = response.total
  } catch (error) {
    console.error('获取列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 取消按钮
const cancel = () => {
  open.value = false
  reset()
}

// 表单重置
const reset = () => {
  form.id = undefined
  form.factoryCode = ''
  form.factoryName = ''
  form.factoryAddress = ''
  form.contactPerson = ''
  form.contactPhone = ''

  // 重置表单验证
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  if (queryFormRef.value) {
    queryFormRef.value.resetFields()
  }
  handleQuery()
}

// 多选框选中数据
const handleSelectionChange = (selection) => {
  selectedRow.value = selection
  ids.value = selection.map(item => item.id)
  codes.value = selection.map(item => item.factoryCode)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

// 抽屉调用：返回当前选中行
const getSelectedRow = () => {
  return selectedRow.value
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset()
  open.value = true
  title.value = '新增厂商'
}

/** 修改按钮操作 */
const handleUpdate = async (row) => {
  reset()
  const postId = row.id || ids.value[0]
  try {
    const response = await detailFactoryList(postId)
    Object.assign(form, response.data)
    open.value = true
    title.value = '修改厂商'
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

/** 提交按钮 */
const submitForm = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.id != undefined) {
          await updateFactoryPost(form)
          ElMessage.success('修改成功')
        } else {
          await addFactoryPost(form)
          ElMessage.success('新增成功')
        }
        open.value = false
        getList()
      } catch (error) {
        console.error('提交失败:', error)
      }
    }
  })
}

/** 删除按钮操作 */
const handleDelete = (row) => {
  const postIds = row.id || ids.value
  const postCodes = row.factoryCode || codes.value

  ElMessageBox.confirm('是否确认删除厂商编码为"' + postCodes + '"的数据项？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await delFactoryPost(postIds)
      getList()
      ElMessage.success('删除成功')
    } catch (error) {
      console.error('删除失败:', error)
    }
  }).catch(() => { })
}

/** 导出按钮操作（注释掉） */
// const handleExport = () => {
//   import('@/utils/zipdownload').then(async (module) => {
//     const download = module.default
//     download.excel('/wms/BusFactory/export', queryParams, `Factory_${new Date().getTime()}.xlsx`)
//   })
// }

// 暴露方法给父组件
defineExpose({
  getSelectedRow
})
</script>

<style scoped>
/* 样式可以根据需要添加 */
</style>