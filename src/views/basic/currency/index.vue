<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="币种名称" prop="currencyName">
        <el-input v-model="queryParams.currencyName" placeholder="请输入币种名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="状态" clearable style="width: 120px">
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
        <el-button type="success" plain icon="el-icon-edit" size="mini" :disabled="single" @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="el-icon-delete" size="mini" :disabled="multiple" @click="handleDelete">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="currencyList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="币种名称" align="center" prop="currencyName" />
      <el-table-column label="币种编码" align="center" prop="currencyCode" />
      <el-table-column label="货币符号" align="center" prop="symbol" width="100" />
      <el-table-column label="显示顺序" align="center" prop="sortOrder" width="100" />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180"></el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)" style="color: #F20000;">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="币种名称" prop="currencyName">
          <el-input v-model="form.currencyName" placeholder="请输入币种名称" />
        </el-form-item>
        <el-form-item label="币种编码" prop="currencyCode">
          <el-input v-model="form.currencyCode" placeholder="请输入币种编码" />
        </el-form-item>
        <el-form-item label="货币符号" prop="symbol">
          <el-input v-model="form.symbol" placeholder="请输入货币符号" style="width: 100px" />
        </el-form-item>
        <el-form-item label="显示顺序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" controls-position="right" :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio label="0">正常</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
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

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { listCurrency, currencySelect, getCurrency, addCurrency, updateCurrency, delCurrency, checkCurrencyNameUnique, checkCurrencyCodeUnique } from '@/api/wms/currency'

const queryFormRef = ref(null)
const formRef = ref(null)
const loading = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const showSearch = ref(true)
const total = ref(0)
const currencyList = ref([])
const title = ref('')
const open = ref(false)

const queryParams = reactive({ pageNum: 1, pageSize: 10, currencyName: '', status: '' })
const form = reactive({ id: undefined, currencyName: '', currencyCode: '', symbol: '', sortOrder: 0, status: '0', remark: '' })
let currencySelectCache = null
const rules = reactive({
  currencyName: [
    { required: true, message: '币种名称不能为空', trigger: 'blur' },
    {
      validator: async (rule, value, callback) => {
        if (!value) return callback()
        try {
          if (form.id != undefined) {
            if (!currencySelectCache) {
              const selectRes = await currencySelect()
              currencySelectCache = selectRes.data || []
            }
            const currentId = String(form.id)
            const matches = (currencySelectCache || []).filter(item => String(item.currencyName) === String(value))
            const isCurrent = matches.some(item => String(item.id) === currentId)
            if (matches.length > 0 && !isCurrent) {
              callback(new Error('币种名称已存在'))
              return
            }
            callback()
          } else {
            const res = await checkCurrencyNameUnique(value, form.id)
            if (!res.data) {
              callback(new Error('币种名称已存在'))
            } else {
              callback()
            }
          }
        } catch (e) { callback() }
      },
      trigger: 'blur'
    }
  ],
  currencyCode: [
    { required: true, message: '币种编码不能为空', trigger: 'blur' },
    {
      validator: async (rule, value, callback) => {
        if (!value) return callback()
        try {
          if (form.id != undefined) {
            if (!currencySelectCache) {
              const selectRes = await currencySelect()
              currencySelectCache = selectRes.data || []
            }
            const currentId = String(form.id)
            const matches = (currencySelectCache || []).filter(item => String(item.currencyCode) === String(value))
            const isCurrent = matches.some(item => String(item.id) === currentId)
            if (matches.length > 0 && !isCurrent) {
              callback(new Error('币种编码已存在'))
              return
            }
            callback()
          } else {
            const res = await checkCurrencyCodeUnique(value, form.id)
            if (!res.data) {
              callback(new Error('币种编码已存在'))
            } else {
              callback()
            }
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
    const response = await listCurrency(queryParams)
    currencyList.value = response.rows
    total.value = response.total
  } catch (error) { console.error(error) }
  finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNum = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }

const handleSelectionChange = (selection) => {
  ids.value = selection.map(item => item.id)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

const cancel = () => { open.value = false; reset() }
const reset = () => {
  form.id = undefined
  form.currencyName = ''
  form.currencyCode = ''
  form.symbol = ''
  form.sortOrder = 0
  form.status = '0'
  form.remark = ''
  formRef.value?.clearValidate()
  currencySelectCache = null
}

const handleAdd = () => { reset(); open.value = true; title.value = '添加结算币种' }
const handleUpdate = async (row) => {
  reset()
  const response = await getCurrency(row.id || ids.value[0])
  Object.assign(form, response.data)
  open.value = true
  title.value = '修改结算币种'
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.id != undefined) {
          await updateCurrency(form)
          ElMessage.success('修改成功')
        } else {
          await addCurrency(form)
          ElMessage.success('新增成功')
        }
        open.value = false
        getList()
      } catch (error) { console.error(error) }
    }
  })
}

const handleDelete = (row) => {
  const postIds = row.id || ids.value
  ElMessageBox.confirm('是否确认删除选中的数据项？', '警告', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    .then(async () => {
      try {
        await delCurrency([postIds])
        ElMessage.success('删除成功')
        getList()
      } catch (error) { console.error(error) }
    }).catch(() => {})
}

const handleStatusChange = async (row) => {
  const text = row.status === '0' ? '启用' : '停用'
  try {
    await updateCurrency(row)
    ElMessage.success(text + '成功')
  } catch (error) {
    row.status = row.status === '0' ? '1' : '0'
  }
}
</script>