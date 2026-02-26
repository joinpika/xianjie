<template>
  <div class="app-container">
    <el-form 
      :model="queryParams" 
      ref="queryFormRef"
      size="small" 
      :inline="true" 
      v-show="showSearch" 
      label-width="68px"
    >
      <el-form-item label="厂商编码" prop="factoryCode">
        <el-input 
          v-model="queryParams.factoryCode" 
          placeholder="请输入厂商编码" 
          clearable 
          @keyup.enter="handleQuery" 
        />
      </el-form-item>
      <el-form-item label="厂商名称" prop="factoryName">
        <el-input 
          v-model="queryParams.factoryName" 
          placeholder="请输入厂商名称" 
          clearable 
          @keyup.enter="handleQuery" 
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :icon="Search" size="small" @click="handleQuery">搜索</el-button>
        <el-button :icon="Refresh" size="small" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button 
          type="primary" 
          plain 
          :icon="Plus" 
          size="small" 
          @click="handleAdd"
          v-hasPermi="['material:factory:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button 
          type="success" 
          plain 
          :icon="Edit" 
          size="small" 
          :disabled="single" 
          @click="handleUpdate"
          v-hasPermi="['material:factory:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button 
          type="danger" 
          plain 
          :icon="Delete" 
          size="small" 
          :disabled="multiple" 
          @click="handleDelete"
          v-hasPermi="['material:factory:remove']"
        >删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table 
      ref="ownTableRef" 
      v-loading="loading" 
      :data="postList" 
      @selection-change="handleSelectionChange"
      border
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="厂商编码" align="center" prop="factoryCode" show-overflow-tooltip />
      <el-table-column label="厂商名称" align="center" prop="factoryName" show-overflow-tooltip />
      <el-table-column label="厂商地址" align="center" prop="factoryAddress" show-overflow-tooltip />
      <el-table-column label="联系人" align="center" prop="contactPerson" />
      <el-table-column label="联系方式" align="center" prop="contactPhone" width="120" />
      <el-table-column label="创建者" align="center" prop="createBy" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="160">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button 
            size="small" 
            type="primary" 
            link 
            :icon="Edit" 
            @click="handleUpdate(scope.row)"
            v-hasPermi="['material:factory:edit']"
          >修改</el-button>
          <el-button 
            size="small" 
            type="danger" 
            link 
            :icon="Delete" 
            @click="handleDelete(scope.row)"
            v-hasPermi="['material:factory:remove']"
          >删除</el-button>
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

    <!-- 添加或修改厂商对话框 -->
    <el-dialog 
      :title="title" 
      v-model="open" 
      width="500px" 
      append-to-body
      :close-on-click-modal="false"
      @close="cancel"
    >
      <el-form 
        ref="formRef" 
        :model="form" 
        :rules="rules" 
        label-width="80px" 
        size="small"
      >
        <el-form-item label="厂商编码" prop="factoryCode">
          <el-input 
            v-model="form.factoryCode" 
            placeholder="请输入厂商编码" 
            :disabled="form.id != undefined"
          />
        </el-form-item>
        <el-form-item label="厂商名称" prop="factoryName">
          <el-input v-model="form.factoryName" placeholder="请输入厂商名称" />
        </el-form-item>
        <el-form-item label="厂商地址" prop="factoryAddress">
          <el-input v-model="form.factoryAddress" placeholder="请输入厂商地址" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="form.contactPerson" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系方式" prop="contactPhone">
          <el-input v-model="form.contactPhone" placeholder="请输入联系方式" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" :loading="submitLoading">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
  listPost,
  detailFactoryList,
  delFactoryPost,
  addFactoryPost,
  updateFactoryPost,
} from "@/api/material/raw"
import { parseTime } from '@/utils/ruoyi' // 假设有时间格式化工具

// 表格和表单引用
const ownTableRef = ref(null)
const queryFormRef = ref(null)
const formRef = ref(null)

// 状态变量
const loading = ref(true)
const submitLoading = ref(false)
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
    { required: true, message: '厂商编码不能为空', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  factoryName: [
    { required: true, message: '厂商名称不能为空', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  factoryAddress: [
    { required: true, message: '厂商地址不能为空', trigger: 'blur' }
  ],
  contactPerson: [
    { required: false, message: '联系人不能为空', trigger: 'blur' }
  ],
  contactPhone: [
    { required: false, message: '联系方式不能为空', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
})

// 初始化
onMounted(() => {
  getList()
})

/** 查询厂商列表 */
const getList = async () => {
  loading.value = true
  try {
    const response = await listPost(queryParams)
    postList.value = response.rows || []
    total.value = response.total || 0
  } catch (error) {
    console.error('获取列表失败:', error)
    ElMessage.error('获取列表失败')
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
  nextTick(() => {
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  })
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

// 返回当前选中行（供父组件调用）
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
  
  if (!postId) {
    ElMessage.warning('请选择要修改的厂商')
    return
  }
  
  try {
    const response = await detailFactoryList(postId)
    if (response.code === 200) {
      Object.assign(form, response.data)
      open.value = true
      title.value = '修改厂商'
    } else {
      ElMessage.error(response.msg || '获取详情失败')
    }
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

/** 提交按钮 */
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        let res
        if (form.id != undefined) {
          res = await updateFactoryPost(form)
          ElMessage.success(res.msg || '修改成功')
        } else {
          res = await addFactoryPost(form)
          ElMessage.success(res.msg || '新增成功')
        }
        open.value = false
        getList()
      } catch (error) {
        console.error('提交失败:', error)
        ElMessage.error(error.msg || '操作失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

/** 删除按钮操作 */
const handleDelete = (row) => {
  const postIds = row.id || ids.value
  const postCodes = row.factoryCode || codes.value
  
  if (!postIds || postIds.length === 0) {
    ElMessage.warning('请选择要删除的厂商')
    return
  }
  
  ElMessageBox.confirm(
    `是否确认删除厂商编码为"${postCodes}"的数据项？`, 
    '警告', 
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const res = await delFactoryPost(postIds)
      ElMessage.success(res.msg || '删除成功')
      getList()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error(error.msg || '删除失败')
    }
  }).catch(() => {})
}

// 暴露方法给父组件
defineExpose({
  getSelectedRow
})
</script>

<style scoped>
/* 可以根据需要添加样式 */
</style>