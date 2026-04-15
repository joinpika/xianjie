<template>
  <div class="app-container basic-form-one-line">
    <el-row :gutter="20">
      <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
        <!-- 区域数据 -->
        <pane size="16">
          <el-col>
            <div class="head-container">
              <el-input v-model="areaTreeName" placeholder="请输入区域名称" clearable
                style="margin-bottom: 20px" />
            </div>
            <div class="head-container">
              <el-tree :data="areaTreeOptions" :props="{ label: 'areaName', children: 'children' }"
                :expand-on-click-node="false" :filter-node-method="filterNode" ref="areaTreeRef" node-key="id"
                highlight-current :default-expand-all="false" @node-click="handleNodeClick" />
            </div>
          </el-col>
        </pane>

        <!-- 供应商数据 -->
        <pane size="84">
          <!-- 查询条件 -->
          <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="90px">
            <el-form-item label="供应商名称" prop="supplierName">
              <el-input v-model="queryParams.supplierName" placeholder="请输入供应商名称" clearable @keyup.enter="handleQuery" style="width: 150px" />
            </el-form-item>
            <el-form-item label="供应商类型" prop="supplierTypeId">
              <el-select v-model="queryParams.supplierTypeId" placeholder="请选择" clearable filterable style="width: 130px">
                <el-option v-for="item in supplierTypeOptions" :key="item.id" :label="item.typeName" :value="String(item.id)" />
              </el-select>
            </el-form-item>
            <el-form-item label="结算币种" prop="currencyId">
              <el-select v-model="queryParams.currencyId" placeholder="请选择" clearable filterable style="width: 130px">
                <el-option v-for="item in currencyOptions" :key="item.id" :label="item.currencyName" :value="String(item.id)" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择" clearable filterable style="width: 100px">
                <el-option label="正常" value="0" />
                <el-option label="停用" value="1" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :icon="Search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button :icon="Refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>

    <!-- 操作按钮 -->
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
      <el-col :span="1.5">
        <el-button type="warning" plain icon="el-icon-download" size="mini" @click="handleExport">导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="info" plain icon="el-icon-upload2" size="mini" @click="handleImport">导入</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 列表数据 -->
    <el-table v-loading="loading" :data="supplierList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" fixed="left" />
      <el-table-column label="创建日期" align="center" prop="createTime" width="120" fixed="left">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="供应商名称" align="center" prop="supplierName" min-width="150" show-overflow-tooltip fixed="left" />
      <el-table-column label="供应商编码" align="center" prop="supplierCode" width="140" show-overflow-tooltip fixed="left" />
      <el-table-column label="地区" align="center" prop="areaName" width="140" show-overflow-tooltip fixed="left" />
      <el-table-column label="供应商简称" align="center" prop="shortName" width="120" show-overflow-tooltip />
      <el-table-column label="供应商类型" align="center" prop="supplierTypeName" width="120" show-overflow-tooltip />
      <el-table-column label="采购员" align="center" prop="buyer" width="120" show-overflow-tooltip />
      <el-table-column label="采购员电话" align="center" prop="buyerPhone" width="140" show-overflow-tooltip />
      <el-table-column label="结算币种" align="center" prop="currencyName" width="110" show-overflow-tooltip />
      <el-table-column label="欠款金额" align="center" prop="debtAmount" width="120">
        <template #default="scope">
          <span style="color: #E6A23C; font-weight: bold;">{{ scope.row.debtAmount ? scope.row.debtAmount.toLocaleString() : '0' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="允许采购" align="center" prop="isAllowShip" width="100">
        <template #default="scope">
          <el-checkbox :model-value="scope.row.isAllowShip === 1 || scope.row.isAllowShip === '1'" disabled />
        </template>
      </el-table-column>
      <el-table-column label="公司电话" align="center" prop="companyPhone" width="140" show-overflow-tooltip />
      <el-table-column label="地址" align="center" prop="address" min-width="220" show-overflow-tooltip />
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="scope">
          <el-switch
            v-model="scope.row.status"
            active-value="0"
            inactive-value="1"
            @change="handleStatusChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="180" fixed="right">
        <template #default="scope">
          <el-tooltip content="查看" placement="top">
            <el-button link type="primary" @click="handleView(scope.row)">查看</el-button>
          </el-tooltip>
          <el-tooltip content="修改" placement="top">
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)"></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 添加或修改供应商对话框（参考图2布局） -->
    <el-dialog :title="title" v-model="open" width="1100px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="isView">
        <el-row :gutter="14">
          <el-col :span="6">
            <el-form-item label="区域选择" prop="areaId">
              <el-cascader v-model="form.areaId" :options="areaOptions"
                :props="{value: 'value', label: 'label', children: 'children', checkStrictly: true, emitPath: false, expandTrigger: 'click'}"
                :show-all-levels="true"
                separator="/"
                placeholder="请选择" clearable filterable :teleported="false" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="供应商名称" prop="supplierName">
              <el-input v-model="form.supplierName" placeholder="请输入" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="供应商编码" prop="supplierCode">
              <el-input v-model="form.supplierCode" placeholder="请输入" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="供应商类型" prop="supplierTypeId">
              <el-select v-model="form.supplierTypeId" placeholder="请选择" clearable filterable style="width: 100%">
                <el-option v-for="item in supplierTypeOptions" :key="item.id" :label="item.typeName" :value="String(item.id)" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="供应商简称" prop="shortName">
              <el-input v-model="form.shortName" placeholder="请输入" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="采购员" prop="buyer">
              <el-input v-model="form.buyer" placeholder="请输入" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="采购员电话" prop="buyerPhone">
              <el-input v-model="form.buyerPhone" placeholder="请输入" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="地址" prop="address">
              <el-input v-model="form.address" type="textarea" :rows="2" placeholder="请输入" maxlength="200" show-word-limit />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="欠款金额" prop="debtAmount">
              <el-input v-model="form.debtAmount" placeholder="由财务系统抓取" disabled>
                <template #prepend>¥</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="允许发货" prop="isAllowShip">
              <el-radio-group v-model="form.isAllowShip">
                <el-radio :label="1">允许</el-radio>
                <el-radio :label="0">不允许</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="结算币种" prop="currencyId">
              <el-select v-model="form.currencyId" placeholder="请选择" clearable filterable style="width: 100%">
                <el-option v-for="item in currencyOptions" :key="item.id" :label="item.currencyName" :value="String(item.id)" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="Email" prop="email">
              <el-input v-model="form.email" placeholder="请输入" maxlength="100" />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="公司电话" prop="companyPhone">
              <el-input v-model="form.companyPhone" placeholder="请输入" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入" maxlength="500" show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>

        <div style="margin: 8px 0 10px;">
          <el-button type="primary" plain size="mini" :disabled="isView" @click="openContactDialog()">新增联系人</el-button>
        </div>
        <el-table :data="form.contactList || []" size="small" border>
          <el-table-column label="序号" type="index" width="60" align="center" />
          <el-table-column label="联系人姓名" prop="contactName" min-width="120" show-overflow-tooltip />
          <el-table-column label="联系人职务" prop="contactPost" min-width="120" show-overflow-tooltip />
          <el-table-column label="联系人电话" prop="contactPhone" min-width="130" show-overflow-tooltip />
          <el-table-column label="联系人邮箱" prop="contactEmail" min-width="160" show-overflow-tooltip />
          <el-table-column label="备注" prop="remark" min-width="150" show-overflow-tooltip />
          <el-table-column label="操作" width="120" align="center">
            <template #default="scope">
              <el-button size="mini" type="text" :disabled="isView" @click="openContactDialog(scope.row, scope.$index)">修改</el-button>
              <el-button size="mini" type="text" style="color:#F20000;" :disabled="isView" @click="removeContact(scope.$index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" :disabled="isView">保存</el-button>
          <el-button type="danger" @click="cancel">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="联系人信息" v-model="contactDialog.open" width="520px" append-to-body>
      <el-form :model="contactDialog.form" label-width="90px">
        <el-form-item label="联系人姓名"><el-input v-model="contactDialog.form.contactName" /></el-form-item>
        <el-form-item label="联系人职务"><el-input v-model="contactDialog.form.contactPost" /></el-form-item>
        <el-form-item label="联系人电话"><el-input v-model="contactDialog.form.contactPhone" /></el-form-item>
        <el-form-item label="联系人邮箱"><el-input v-model="contactDialog.form.contactEmail" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="contactDialog.form.remark" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitContactDialog">确定</el-button>
        <el-button @click="contactDialog.open = false">取消</el-button>
      </template>
    </el-dialog>

    <!-- 供应商导入对话框（参考 system/user 导入交互） -->
    <el-dialog :title="upload.title" v-model="upload.open" width="400px" append-to-body>
      <el-upload ref="uploadRef" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :on-change="handleFileChange"
        :on-remove="handleFileRemove" :auto-upload="false" drag>
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip text-center">
            <div class="el-upload__tip">
              <el-checkbox v-model="upload.updateSupport" />是否更新已经存在的供应商数据
            </div>
            <span>仅允许导入xls、xlsx格式文件。</span>
            <el-link type="primary" underline="never" style="font-size: 12px; vertical-align: baseline"
              @click="importTemplate">下载模板</el-link>
            <el-link type="success" underline="never" style="font-size: 12px; vertical-align: baseline; margin-left: 10px"
              @click="downloadImportDemoData">下载15条测试数据</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm">确 定</el-button>
          <el-button @click="upload.open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
        </pane>
      </splitpanes>
    </el-row>
  </div>
</template>

<style>
/* basic 模块：表单 label 单行展示（防止“供应商名称/供应商简称”等被挤成两行）
   Element Plus 在不同组件/场景下可能多包一层 wrap，这里同时覆盖，并提高优先级。 */
.basic-form-one-line .el-form-item__label-wrap,
.basic-form-one-line .el-form-item__label,
.basic-form-one-line .el-form-item__label * {
  white-space: nowrap !important;
}
.basic-form-one-line .el-form-item__label {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, UploadFilled } from '@element-plus/icons-vue'
import { parseTime } from '@/utils/ruoyi'
import { listSupplier, supplierSelect, getSupplier, addSupplier, updateSupplier, delSupplier, checkSupplierCodeUnique } from '@/api/wms/supplier'
import { supplierTypeSelect } from '@/api/wms/supplierType'
import { currencySelect } from '@/api/wms/currency'
import { areaCascader, areaTreeselect } from '@/api/wms/wmsArea'
import { download } from '@/utils/request'
import { validEmail, validContactPhone } from '@/utils/validate'
import * as XLSX from 'xlsx'
import useAppStore from '@/store/modules/app'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { getToken } from '@/utils/auth'

const appStore = useAppStore()

const queryFormRef = ref(null)
const formRef = ref(null)
const uploadRef = ref(null)
const loading = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const showSearch = ref(true)
const total = ref(0)
const supplierList = ref([])
const supplierTypeOptions = ref([])
const currencyOptions = ref([])
const areaOptions = ref([])
const areaTreeName = ref('')
const areaTreeOptions = ref([])
const areaTreeRef = ref(null)
const title = ref('')
const open = ref(false)
const isView = ref(false)
/*** 供应商导入参数 */
const upload = reactive({
  open: false,
  title: '',
  isUploading: false,
  updateSupport: 0,
  headers: { Authorization: 'Bearer ' + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + '/wms/supplier/importData'
})

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  supplierName: '',
  supplierTypeId: '',
  areaId: undefined,
  currencyId: '',
  status: ''
})

const form = reactive({
  id: undefined,
  supplierName: '',
  supplierCode: '',
  supplierTypeId: '',
  contactPerson: '',
  contactPhone: '',
  areaId: null,
  areaName: '',
  address: '',
  isAllowShip: 1,
  debtAmount: 0,
  currencyId: '',
  sortOrder: 0,
  status: '0',
  remark: '',
  contactList: []
})

const contactDialog = reactive({
  open: false,
  index: -1,
  form: { contactName: '', contactPost: '', contactPhone: '', contactEmail: '', remark: '' }
})

const rules = reactive({
  supplierName: [{ required: true, message: '供应商名称不能为空', trigger: 'blur' }],
  supplierCode: [
    { required: true, message: '供应商编码不能为空', trigger: 'blur' },
    {
      validator: async (rule, value, callback) => {
        if (!value) return callback()
        try {
          const res = await checkSupplierCodeUnique(value, form.id)
          if (!res.data) {
            callback(new Error('供应商编码已存在'))
          } else {
            callback()
          }
        } catch (e) { callback() }
      },
      trigger: 'blur'
    }
  ],
  supplierTypeId: [{ required: true, message: '请选择供应商类型', trigger: 'change' }],
  areaId: [{ required: true, message: '请选择区域', trigger: 'change' }],
  shortName: [{ required: true, message: '供应商简称不能为空', trigger: 'blur' }],
  buyer: [{ required: true, message: '采购员不能为空', trigger: 'blur' }],
  buyerPhone: [{
    validator: (rule, value, callback) => {
      if (!value || validContactPhone(value)) {
        callback()
        return
      }
      callback(new Error('采购员电话格式不正确'))
    },
    trigger: 'blur'
  }],
  companyPhone: [{
    validator: (rule, value, callback) => {
      if (!value || validContactPhone(value)) {
        callback()
        return
      }
      callback(new Error('公司电话格式不正确'))
    },
    trigger: 'blur'
  }],
  currencyId: [{ required: true, message: '请选择结算币种', trigger: 'change' }],
  email: [{
    validator: (rule, value, callback) => {
      if (!value || validEmail(value)) {
        callback()
        return
      }
      callback(new Error('Email格式不正确'))
    },
    trigger: 'blur'
  }],
  address: [{ required: true, message: '地址不能为空', trigger: 'blur' }]
})

onMounted(() => {
  getList()
  getOptions()
  getAreaTree()
})

const getList = async () => {
  loading.value = true
  try {
    const response = await listSupplier(queryParams)
    supplierList.value = response.rows
    total.value = response.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const getOptions = async () => {
  try {
    const [areaRes, supplierTypeRes, currencyRes] = await Promise.all([
      areaCascader(),
      supplierTypeSelect(),
      currencySelect()
    ])
    areaOptions.value = areaRes.data || []
    supplierTypeOptions.value = supplierTypeRes.data || []
    currencyOptions.value = currencyRes.data || []
  } catch (error) {
    console.error(error)
  }
}

const normalizeAreaTreeNodes = (nodes = []) => {
  return nodes.map((node) => {
    const children = node.children ? normalizeAreaTreeNodes(node.children) : []
    return {
      ...node,
      id: node.id ?? node.areaId ?? node.value,
      areaName: node.areaName ?? node.label ?? '',
      children
    }
  })
}

const collectAreaIds = (node, result = []) => {
  const currentId = node?.id ?? node?.areaId ?? node?.value
  if (currentId !== undefined && currentId !== null && currentId !== '') {
    result.push(currentId)
  }
  ;(node?.children || []).forEach((child) => collectAreaIds(child, result))
  return result
}

/** 通过条件过滤节点 */
const filterNode = (value, data) => {
  if (!value) return true
  return (data.areaName || '').indexOf(value) !== -1
}

/** 节点单击事件：切换区域后刷新列表 */
const handleNodeClick = (data) => {
  const areaIds = collectAreaIds(data)
  queryParams.areaId = undefined
  queryParams.params = {
    ...(queryParams.params || {}),
    areaIds: areaIds.join(',')
  }
  handleQuery()
}

/** 查询区域树结构 */
const getAreaTree = async () => {
  try {
    const response = await areaTreeselect()
    areaTreeOptions.value = normalizeAreaTreeNodes(response.data || [])
  } catch (error) {
    console.error(error)
  }
}

watch(areaTreeName, val => {
  areaTreeRef.value?.filter(val)
})

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.areaId = undefined
  queryParams.params = {}
  areaTreeName.value = ''
  areaTreeRef.value?.setCurrentKey(null)
  handleQuery()
}

const handleSelectionChange = (selection) => {
  ids.value = selection.map(item => item.id)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

const cancel = () => {
  open.value = false
  reset()
}

const reset = () => {
  form.id = undefined
  form.supplierName = ''
  form.supplierCode = ''
  form.supplierTypeId = ''
  form.shortName = ''
  form.buyer = ''
  form.buyerPhone = ''
  form.email = ''
  form.companyPhone = ''
  form.contactPerson = ''
  form.contactPhone = ''
  form.areaId = null
  form.areaName = ''
  form.address = ''
  form.isAllowShip = 1
  form.debtAmount = 0
  form.currencyId = ''
  form.sortOrder = 0
  form.status = '0'
  form.remark = ''
  form.contactList = []
  formRef.value?.clearValidate()
}

const handleAdd = () => {
  reset()
  open.value = true
  isView.value = false
  title.value = '添加供应商'
}

const handleView = async (row) => {
  await handleUpdate(row)
  isView.value = true
  title.value = '查看供应商'
}

const handleUpdate = async (row) => {
  reset()
  const response = await getSupplier(row.id || ids.value[0])
  Object.assign(form, response.data)
  if (form.supplierTypeId) {
    form.supplierTypeId = String(form.supplierTypeId)
  }
  if (form.currencyId) {
    form.currencyId = String(form.currencyId)
  }
  form.contactList = form.contactList || []
  open.value = true
  isView.value = false
  title.value = '修改供应商'
}

const openContactDialog = (row = null, index = -1) => {
  contactDialog.index = index
  contactDialog.form = row ? { ...row } : { contactName: '', contactPost: '', contactPhone: '', contactEmail: '', remark: '' }
  contactDialog.open = true
}

const submitContactDialog = () => {
  if (!contactDialog.form.contactName) {
    ElMessage.warning('联系人姓名不能为空')
    return
  }
  if (contactDialog.form.contactPhone && !validContactPhone(contactDialog.form.contactPhone)) {
    ElMessage.warning('联系人电话格式不正确')
    return
  }
  if (contactDialog.form.contactEmail && !validEmail(contactDialog.form.contactEmail)) {
    ElMessage.warning('联系人邮箱格式不正确')
    return
  }
  const list = form.contactList || []
  if (contactDialog.index >= 0) list.splice(contactDialog.index, 1, { ...contactDialog.form })
  else list.push({ ...contactDialog.form })
  form.contactList = list
  contactDialog.open = false
}

const removeContact = (index) => {
  form.contactList.splice(index, 1)
}

const submitForm = async () => {
  if (isView.value) {
    cancel()
    return
  }
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (form.areaId && areaOptions.value.length > 0) {
        form.areaName = findAreaName(areaOptions.value, form.areaId)
      }
      // 只提交后端已支持字段（避免因“样式补充字段”导致后端报错）
      const submitData = {
        id: form.id,
        supplierName: form.supplierName,
        supplierCode: form.supplierCode,
        supplierTypeId: form.supplierTypeId ? Number(form.supplierTypeId) : undefined,
        shortName: form.shortName,
        buyer: form.buyer,
        buyerPhone: form.buyerPhone,
        contactPerson: form.contactPerson,
        contactPhone: form.contactPhone,
        email: form.email,
        companyPhone: form.companyPhone,
        areaId: Array.isArray(form.areaId) ? form.areaId[form.areaId.length - 1] : form.areaId,
        areaName: form.areaName,
        address: form.address,
        isAllowShip: form.isAllowShip,
        debtAmount: form.debtAmount,
        currencyId: form.currencyId ? Number(form.currencyId) : undefined,
        sortOrder: form.sortOrder,
        status: form.status,
        remark: form.remark,
        contactList: form.contactList || []
      }
      try {
        if (form.id != undefined) {
          await updateSupplier(submitData)
          ElMessage.success('修改成功')
        } else {
          await addSupplier(submitData)
          ElMessage.success('新增成功')
        }
        open.value = false
        getList()
      } catch (error) {
        console.error(error)
      }
    }
  })
}

const findAreaName = (areas, id) => {
  if (Array.isArray(id)) {
    id = id[id.length - 1]
  }
  for (const area of areas) {
    const areaId = area.id ?? area.value
    const areaName = area.areaName ?? area.label
    if (areaId === id) return areaName || ''
    if (area.children) {
      const name = findAreaName(area.children, id)
      if (name) return name
    }
  }
  return ''
}

const handleDelete = (row) => {
  const postIds = row.id || ids.value
  ElMessageBox.confirm('是否确认删除选中的数据项？', '警告', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    .then(async () => {
      try {
        await delSupplier(postIds)
        ElMessage.success('删除成功')
        getList()
      } catch (error) {
        console.error(error)
      }
    }).catch(() => {})
}

const handleStatusChange = async (row) => {
  const text = row.status === '0' ? '启用' : '停用'
  try {
    await updateSupplier(row)
    ElMessage.success(text + '成功')
  } catch (error) {
    row.status = row.status === '0' ? '1' : '0'
  }
}

const handleExport = () => {
  ElMessageBox.confirm('是否确认导出所有供应商数据？', '警告', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    .then(() => {
      download('/wms/supplier/export', { ...queryParams }, `supplier_${new Date().getTime()}.xlsx`)
    }).catch(() => {})
}

const handleImport = () => {
  upload.title = '供应商导入'
  upload.open = true
}

const importTemplate = () => {
  download('/wms/supplier/importTemplate', {}, `供应商导入模板_${new Date().getTime()}.xlsx`)
}

const collectLeafAreaNodes = (nodes, path = [], result = []) => {
  ;(nodes || []).forEach(node => {
    const areaName = node.label || node.areaName || ''
    const currentPath = [...path, areaName].filter(Boolean)
    if (node.children && node.children.length > 0) {
      collectLeafAreaNodes(node.children, currentPath, result)
    } else {
      result.push({ areaName, areaPath: currentPath.join('/') })
    }
  })
  return result
}

const downloadImportDemoData = () => {
  if (!supplierTypeOptions.value.length || !currencyOptions.value.length || !areaOptions.value.length) {
    ElMessage.warning('基础字典未加载完成，请稍后再试')
    return
  }
  const leafAreas = collectLeafAreaNodes(areaOptions.value)
  if (!leafAreas.length) {
    ElMessage.warning('地区数据不足，无法生成测试数据')
    return
  }
  const seed = Date.now()
  const rows = Array.from({ length: 15 }).map((_, index) => {
    const no = index + 1
    const type = supplierTypeOptions.value[index % supplierTypeOptions.value.length]
    const currency = currencyOptions.value[index % currencyOptions.value.length]
    const area = leafAreas[index % leafAreas.length]
    return {
      供应商名称: `测试供应商${String(no).padStart(2, '0')}`,
      供应商编码: `GYS_TEST_${seed}_${String(no).padStart(2, '0')}`,
      供应商类型编码: type.typeCode || '',
      供应商类型名称: type.typeName || '',
      结算币种编码: currency.currencyCode || '',
      结算币种名称: currency.currencyName || '',
      地区名称: area.areaName || '',
      '地区路径(国家/地区/省/市)': area.areaPath || '',
      联系人: `联系人${no}`,
      联系电话: `1381000${String(1000 + no).slice(-4)}`,
      供应商简称: `测供${no}`,
      采购员: `采购员${no}`,
      采购员电话: `1391000${String(1000 + no).slice(-4)}`,
      Email: `supplier${no}@test.com`,
      公司电话: `021-7777${String(1000 + no).slice(-4)}`,
      详细地址: `供应地址${no}号`,
      '允许发货(1允许0禁止)': 1,
      '状态(0正常1停用)': '0',
      显示顺序: no,
      备注: `导入测试数据${no}`,
      '联系人明细(姓名|职务|电话|邮箱|备注;...)': `联系人${no}|采购主管|1381000${String(1000 + no).slice(-4)}|s${no}@test.com|主要联系人`
    }
  })
  const headers = [
    '供应商名称', '供应商编码', '供应商类型编码', '供应商类型名称', '结算币种编码', '结算币种名称',
    '地区名称', '地区路径(国家/地区/省/市)', '联系人', '联系电话', '供应商简称', '采购员',
    '采购员电话', 'Email', '公司电话', '详细地址', '允许发货(1允许0禁止)', '状态(0正常1停用)',
    '显示顺序', '备注', '联系人明细(姓名|职务|电话|邮箱|备注;...)'
  ]
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers })
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '供应商导入数据')
  XLSX.writeFile(workbook, `供应商导入测试数据15条_${seed}.xlsx`)
  ElMessage.success('测试导入数据已生成')
}

const handleFileUploadProgress = () => {
  upload.isUploading = true
}

const handleFileRemove = () => {
  upload.isUploading = false
}

const handleFileChange = () => {
  // 选中文件后由“确定”按钮触发上传
}

const submitFileForm = () => {
  if (!uploadRef.value) return
  uploadRef.value.submit()
}

const handleFileSuccess = (response) => {
  upload.isUploading = false
  upload.open = false
  try { uploadRef.value?.clearFiles?.() } catch (e) {}
  const msg = response?.data || response?.msg || '导入完成'
  ElMessageBox.alert(msg, '导入结果', { dangerouslyUseHTMLString: true, type: 'success' })
  getList()
}
</script>
