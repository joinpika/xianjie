<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入名称"
          clearable
          size="small"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="开始时间" prop="deployTime">
        <el-date-picker 
          clearable 
          size="small"
          v-model="queryParams.deployTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="选择时间"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" size="small" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" size="small" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Plus"
          size="small"
          @click="handleLoadXml"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          size="small"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:deployment:remove']"
        >删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-alert title="流程设计说明" type="success">
      <template #title>
        <p>流程设计说明:</p>
        <div>1、XML文件中的流程定义id属性用作流程定义的key参数。</div>
        <div>2、XML文件中的流程定义name属性用作流程定义的name参数。如果未给定name属性，会使用id作为name。</div>
        <div>3、当每个唯一key的流程第一次部署时，指定版本为1。对其后所有使用相同key的流程定义，部署时版本会在该key当前已部署的最高版本号基础上加1。key参数用于区分流程定义。</div>
        <div>4、id参数设置为{processDefinitionKey}:{processDefinitionVersion}:{generated-id}，其中generated-id是一个唯一数字，用以保证在集群环境下，流程定义缓存中，流程id的唯一性。</div>
      </template>
    </el-alert>

    <el-table 
      v-loading="loading" 
      fit 
      :data="definitionList" 
      border 
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="流程编号" align="center" prop="deploymentId" :show-overflow-tooltip="true"/>
      <el-table-column label="流程标识" align="center" prop="flowKey" :show-overflow-tooltip="true" />
      <el-table-column label="流程分类" align="center" prop="category" />
      <el-table-column label="流程名称" align="center" width="120" :show-overflow-tooltip="true">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleReadImage(row.deploymentId)">
            <span>{{ row.name }}</span>
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="业务表单" align="center" :show-overflow-tooltip="true">
        <template #default="{ row }">
          <el-button v-if="row.formId" type="primary" link @click="handleForm(row.formId)">
            <span>{{ row.formName }}</span>
          </el-button>
          <label v-else>暂无表单</label>
        </template>
      </el-table-column>
      <el-table-column label="流程版本" align="center">
        <template #default="{ row }">
          <el-tag size="large">v{{ row.version }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center">
        <template #default="{ row }">
          <el-tag type="success" v-if="row.suspensionState === 1">激活</el-tag>
          <el-tag type="warning" v-if="row.suspensionState === 2">挂起</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="部署时间" align="center" prop="deploymentTime" width="180"/>
      <el-table-column label="操作" width="250" fixed="right" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button @click="handleLoadXml(row)" icon="Edit" type="primary" link size="small">设计</el-button>
          <el-button @click="handleAddForm(row)" icon="Promotion" type="primary" link size="small" v-if="row.formId == null">配置主表单</el-button>
          <el-button @click="handleUpdateSuspensionState(row)" icon="VideoPause" type="primary" link size="small" v-if="row.suspensionState === 1">挂起</el-button>
          <el-button @click="handleUpdateSuspensionState(row)" icon="VideoPlay" type="primary" link size="small" v-if="row.suspensionState === 2">激活</el-button>
          <el-button @click="handleDelete(row)" icon="Delete" type="primary" link size="small" v-hasPermi="['system:deployment:remove']">删除</el-button>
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

    <!-- 添加或修改流程定义对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="看看" prop="name">
          <el-input v-model="form.name" placeholder="请输入看看" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- bpmn20.xml导入对话框 -->
    <el-dialog :title="upload.title" v-model="upload.open" width="400px" append-to-body>
      <el-upload
        ref="uploadRef"
        :limit="1"
        accept=".xml"
        :headers="upload.headers"
        :action="upload.url + '?name=' + upload.name + '&category=' + upload.category"
        :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress"
        :on-success="handleFileSuccess"
        :auto-upload="false"
        drag
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或 <em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            流程名称：<el-input v-model="upload.name"/>
            流程分类：
            <div>
              <el-select v-model="upload.category" placeholder="请选择流程分类">
                <el-option
                  v-for="dict in dictStore.dicts.sys_process_category"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </div>
          </div>
          <div class="el-upload__tip" style="color:red">提示：仅允许导入"bpmn20.xml"格式文件！</div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm">确 定</el-button>
          <el-button @click="upload.open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 流程图 -->
    <el-dialog :title="readImage.title" v-model="readImage.open" width="70%" append-to-body>
      <bpmn-viewer :flowData="flowData"/>
    </el-dialog>

    <!--表单配置详情-->
    <el-dialog :title="formTitle" v-model="formConfOpen" width="50%" append-to-body>
      <div class="test-form">
        <v-form-render :form-data="formData" ref="vFormRef"/>
      </div>
    </el-dialog>

    <!--挂载表单-->
    <el-dialog :title="formDeployTitle" v-model="formDeployOpen" width="60%" append-to-body>
      <el-row :gutter="24">
        <el-col :span="10" :xs="24">
          <el-table
            ref="singleTableRef"
            :data="formList"
            border
            highlight-current-row
            @current-change="handleCurrentChange"
            style="width: 100%"
          >
            <el-table-column label="表单编号" align="center" prop="formId" />
            <el-table-column label="表单名称" align="center" prop="formName" />
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
              <template #default="{ row }">
                <el-button size="small" type="primary" link @click="submitFormDeploy(row)">确定</el-button>
              </template>
            </el-table-column>
          </el-table>

          <pagination
            small
            layout="prev, pager, next"
            v-show="formTotal > 0"
            :total="formTotal"
            v-model:page="formQueryParams.pageNum"
            v-model:limit="formQueryParams.pageSize"
            @pagination="ListFormDeploy"
          />
        </el-col>
        <el-col :span="14" :xs="24">
          <div class="test-form">
            <v-form-render :form-data="formData" ref="vFormCurrentRowRef"/>
          </div>
        </el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script setup>
import { 
  ref, 
  reactive, 
  onMounted, 
  nextTick, 
  getCurrentInstance 
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { useDictStore } from '@/store/modules/dict' // 根据实际路径调整

// API 导入
import {
  listDefinition,
  updateState,
  delDeployment,
  addDeployment,
  updateDeployment,
  exportDeployment,
  definitionStart,
  flowXmlAndNode
} from "@/api/flowable/definition"
import { getToken } from "@/utils/auth"
import { getForm, addDeployForm, listForm } from "@/api/flowable/form"
import BpmnViewer from '@/components/Process/viewer'
import Model from './model'

// 组件注册
defineOptions({
  name: "Definition"
})

// 获取实例和路由
const { proxy } = getCurrentInstance()
const route = useRoute()
const router = useRouter()
const dictStore = useDictStore()

// Refs
const queryFormRef = ref()
const formRef = ref()
const uploadRef = ref()
const singleTableRef = ref()
const vFormRef = ref()
const vFormCurrentRowRef = ref()

// 响应式数据
const loading = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const showSearch = ref(true)
const total = ref(0)
const definitionList = ref([])
const title = ref("")
const open = ref(false)
const formConfOpen = ref(false)
const formTitle = ref("")
const formDeployOpen = ref(false)
const formDeployTitle = ref("")
const formList = ref([])
const formTotal = ref(0)
const formData = ref({})
const currentRow = ref(null)

const readImage = reactive({
  open: false,
  title: "",
  src: ""
})

const upload = reactive({
  open: false,
  title: "",
  isUploading: false,
  name: null,
  category: null,
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/flowable/definition/import"
})

const flowData = reactive({})

const form = reactive({
  id: null,
  name: null,
  category: null,
  key: null,
  tenantId: null,
  deployTime: null,
  derivedFrom: null,
  derivedFromRoot: null,
  parentDeploymentId: null,
  engineVersion: null
})

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: null,
  category: null,
  key: null,
  tenantId: null,
  deployTime: null,
  derivedFrom: null,
  derivedFromRoot: null,
  parentDeploymentId: null,
  engineVersion: null
})

const formQueryParams = reactive({
  pageNum: 1,
  pageSize: 10
})

const formDeployParam = reactive({
  formId: null,
  deployId: null
})

const rules = reactive({})

// 生命周期
onMounted(() => {
  getList()
})

// 监听路由变化（替代 activated）
// 如果需要监听路由参数变化，可以使用 watch
import { watch } from 'vue'
watch(() => route.query.t, (newVal) => {
  if (newVal != null) {
    getList()
  }
})

// 方法
const getList = async () => {
  loading.value = true
  try {
    const response = await listDefinition(queryParams)
    definitionList.value = response.data.records
    total.value = response.data.total
  } finally {
    loading.value = false
  }
}

const handleClose = (done) => {
  ElMessageBox.confirm('确定要关闭吗？关闭未保存的修改都会丢失？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    done()
  }).catch(() => {})
}

const cancel = () => {
  open.value = false
  reset()
}

const reset = () => {
  Object.assign(form, {
    id: null,
    name: null,
    category: null,
    key: null,
    tenantId: null,
    deployTime: null,
    derivedFrom: null,
    derivedFromRoot: null,
    parentDeploymentId: null,
    engineVersion: null
  })
  proxy.resetForm("formRef")
}

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

const resetQuery = () => {
  proxy.resetForm("queryFormRef")
  handleQuery()
}

const handleSelectionChange = (selection) => {
  ids.value = selection.map(item => item.deploymentId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

const handleAdd = () => {
  reset()
  open.value = true
  title.value = "添加流程定义"
}

const handleLoadXml = (row) => {
  router.push({ 
    path: '/flowable/definition/model',
    query: { deployId: row?.deploymentId }
  })
}

const handleReadImage = async (deployId) => {
  readImage.title = "流程图"
  readImage.open = true
  try {
    const res = await flowXmlAndNode({ deployId })
    Object.assign(flowData, res.data)
  } catch (error) {
    console.error(error)
  }
}

const handleForm = async (formId) => {
  try {
    const res = await getForm(formId)
    formTitle.value = "表单详情"
    formConfOpen.value = true
    await nextTick()
    vFormRef.value.setFormJson(JSON.parse(res.data.formContent))
    await nextTick()
    vFormRef.value.disableForm()
  } catch (error) {
    console.error(error)
  }
}

const handleDefinitionStart = async (row) => {
  try {
    const res = await definitionStart(row.id)
    proxy.$modal.msgSuccess(res.msg)
  } catch (error) {
    console.error(error)
  }
}

const handleAddForm = (row) => {
  formDeployParam.deployId = row.deploymentId
  ListFormDeploy()
}

const ListFormDeploy = async () => {
  try {
    const res = await listForm(formQueryParams)
    formList.value = res.rows
    formTotal.value = res.total
    formDeployOpen.value = true
    formDeployTitle.value = "挂载表单"
  } catch (error) {
    console.error(error)
  }
}

const submitFormDeploy = async (row) => {
  formDeployParam.formId = row.formId
  try {
    const res = await addDeployForm(formDeployParam)
    proxy.$modal.msgSuccess(res.msg)
    formDeployOpen.value = false
    getList()
  } catch (error) {
    console.error(error)
  }
}

const handleCurrentChange = async (data) => {
  if (data) {
    await nextTick()
    vFormCurrentRowRef.value.setFormJson(JSON.parse(data.formContent))
    await nextTick()
    vFormCurrentRowRef.value.disableForm()
  }
}

const handleUpdateSuspensionState = async (row) => {
  const state = row.suspensionState === 1 ? 2 : 1
  const params = {
    deployId: row.deploymentId,
    state: state
  }
  try {
    const res = await updateState(params)
    proxy.$modal.msgSuccess(res.msg)
    getList()
  } catch (error) {
    console.error(error)
  }
}

const handleUpdate = async (row) => {
  reset()
  const id = row.deploymentId || ids.value
  try {
    const response = await getDeployment(id)
    Object.assign(form, response.data)
    open.value = true
    title.value = "修改流程定义"
  } catch (error) {
    console.error(error)
  }
}

const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      if (form.id != null) {
        await updateDeployment(form)
        proxy.$modal.msgSuccess("修改成功")
      } else {
        await addDeployment(form)
        proxy.$modal.msgSuccess("新增成功")
      }
      open.value = false
      getList()
    } catch (error) {
      console.error(error)
    }
  })
}

const handleDelete = async (row) => {
  const deploymentIds = row.deploymentId || ids.value
  try {
    await ElMessageBox.confirm(
      '是否确认删除流程定义编号为"' + deploymentIds + '"的数据项?', 
      "警告", 
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )
    await delDeployment(deploymentIds)
    getList()
    proxy.$modal.msgSuccess("删除成功")
  } catch (error) {
    // 用户取消或错误处理
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const handleExport = async () => {
  try {
    await ElMessageBox.confirm(
      '是否确认导出所有流程定义数据项?', 
      "警告", 
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )
    const response = await exportDeployment(queryParams)
    proxy.download(response.msg)
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const handleImport = () => {
  upload.title = "bpmn20.xml文件导入"
  upload.open = true
}

const handleFileUploadProgress = () => {
  upload.isUploading = true
}

const handleFileSuccess = (response) => {
  upload.open = false
  upload.isUploading = false
  uploadRef.value.clearFiles()
  ElMessage.success(response.msg)
  getList()
}

const submitFileForm = () => {
  uploadRef.value.submit()
}
</script>