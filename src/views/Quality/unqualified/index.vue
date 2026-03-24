<template>
  <div class="app-container">
    <el-card shadow="never" class="search-wrapper">
      <el-form :model="searchForm" ref="queryRef" :inline="true" v-show="showSearch">
          <el-form-item label="质检单号" prop="inboundNo">
            <el-input
              v-model="searchForm.inboundNo"
              placeholder="请输入质检单号"
              clearable
              style="width: 200px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="批次号" prop="batchNo">
          <el-input
            v-model="searchForm.inboundNo"
            placeholder="请输入批次号"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="质检时间" style="width: 308px">
          <el-date-picker
            v-model="dateRange"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-wrapper">
      <el-table 
        v-loading="loading" 
        :data="mainList" 
        @selection-change="handleSelectionChange"
        :header-cell-style="{ backgroundColor: '#f5f7fa', color: '#606266' }"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="序号" type="index" width="50" align="center" />
        <el-table-column label="质检单号" align="center" prop="orderNo" min-width="150" :show-overflow-tooltip="true"/>
        <el-table-column label="批次号" align="center" prop="type"/>
        <el-table-column label="不合格数量" align="center" prop="totalQuantity" />
        <el-table-column label="处理方式" align="center" prop="totalQuantity" />
        <el-table-column label="处理状态" align="center" prop="totalQuantity">
           <template #default="scope">
             <span v-if="scope.row.status === '质检通过'" style="color: #009266" >已处理</span>
             <span v-else style="color: #d30000">待处理</span>
          </template>
        </el-table-column>
        <el-table-column label="处理时间" align="center" prop="totalQuantity" />
        <!-- <el-table-column label="创建人" align="center" prop="createBy" />
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column> -->
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="280" fixed="right">
          <template #default="scope">
               <el-button link type="primary" @click="handleBatch(scope.row)">处理不合格产品</el-button>
            <!-- <el-button link type="primary" @click="handleDialog('view', scope.row)">查看</el-button> -->
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="searchForm.pageNum"
        v-model:limit="searchForm.pageSize"
        @pagination="getList"
      />
    </el-card>

    <!-- (新增/修改/查看)弹窗 -->
    <add-edit ref="rawDialogRef" @refresh="getList"></add-edit>

    <!-- 导入对话框 -->
    <el-dialog :title="upload.title" v-model="upload.open" width="400px" append-to-body>
      <el-upload 
        ref="uploadRef" 
        :limit="1" 
        accept=".xlsx, .xls" 
        :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport" 
        :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress" 
        :on-success="handleFileSuccess" 
        :auto-upload="false" 
        drag
      >
        <el-icon class="el-icon--upload"><Upload /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip text-center">
            <div class="el-upload__tip">
              <el-checkbox v-model="upload.updateSupport" />是否更新已经存在的数据
            </div>
            <span>仅允许导入xls、xlsx格式文件。</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">
              下载模板
            </el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm" size="small">确 定</el-button>
          <el-button @click="upload.open = false" size="small">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看批次号 -->
     <!-- <el-dialog title="查看批次号" v-model="batchDialogVisible" width="450px">
      <div class="batch-info">
        批次号：{{ batchNumber }}
      </div>
     </el-dialog> -->

        <!-- 处理不合格品 -->
     <el-dialog title="处理不合格品" v-model="batchDialogVisible" width="500px">
    <el-form :model="batchForm" ref="batchFormRef">
      <el-form-item label="处理方法" prop="radio">
        <el-radio-group v-model="batchForm.radio" prop="radio">
          <el-radio label="1">拒收</el-radio>
          <el-radio label="2">报废</el-radio>
        </el-radio-group> 
      </el-form-item>
    </el-form>
     <template #footer>
       <div class="dialog-footer" style="margin-top: 20px;">
         <el-button type="primary" @click="handleBatch(batchForm.radio)" size="small">保存</el-button>
         <el-button size="small" @click="batchDialogVisible = false" type="default">取消</el-button>
       </div>
     </template>
     </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Upload, Download, Refresh, Printer, Search, View, Cpu, Checked, Document } from '@element-plus/icons-vue'
import { getToken } from '@/utils/auth'
import addEdit from './components/addEdit.vue'
import { listBusInboundMain, getBusInboundMainExport, delBusInboundMain } from '@/api/statistics/BusInboundMain'
import { parseTime } from '@/utils/ruoyi'
import { download } from '@/utils/request'

// 响应式数据
const batchNumber = ref('')
const batchDialogVisible = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const mainList = ref([])
const dateRange = ref([])
const rawDialogRef = ref(null)
const mainTableRef = ref(null)
const uploadRef = ref(null)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const batchForm = reactive({
  radio: ''
})
// 搜索表单
const searchForm = reactive({
  inboundNo: '',
  inventoryType: '',
  pageSize: 10,
  pageNum: 1
})

const handleBatch = (row) => {
  batchDialogVisible.value = true
  batchForm.radio = ''
}

// 导入参数
const upload = reactive({
  open: false,
  title: '',
  isUploading: false,
  updateSupport: 0,
  headers: { Authorization: 'Bearer ' + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + '/system/user/importData'
})

// 行点击事件（展开/折叠）
const handleRowClick = (row) => {
  if (mainTableRef.value) {
    mainTableRef.value.toggleRowExpansion(row)
  }
}

// 转为入库单
const handleConvert = () => {
  ElMessageBox.confirm('是否确认把待入库单转为入库单，转入后不得恢复待入库单？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      ElMessage.info('功能开发中')
    })
    .catch(() => {
      ElMessage.info('已取消')
    })
}

// 打印
const handlePrint = () => {
  ElMessage.info('功能开发中')
}

// 批量打印
const handleBatchPrint = () => {
  ElMessage.info('功能开发中')
}

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
        const params = {
      ...searchForm,
      beginInboundDate: dateRange.value?.[0] || '',
      endInboundDate: dateRange.value?.[1] || ''
    }
    
    const res = await listBusInboundMain(params)
    if (res.code === 200) {
      // 模拟数据转换（实际开发中替换为真实数据）
      total.value = res.total || 0
      mainList.value = (res.rows || []).map((item, index) => {
        let typeStr = ''
        if (item.inventoryType == 0) typeStr = '成品'
        else if (item.inventoryType == 1) typeStr = '半成品'
        else if (item.inventoryType == 2) typeStr = '原料'
        else if (item.inventoryType == 3) typeStr = '辅料'

        const details = item.busInboundDetailList || item.details || []
        const totalQuantity = details.reduce((sum, d) => sum + (d.quantity || d.purchaseQty || 0), 0)
        
        return {
          ...item,
          orderNo: item.inboundNo,
          type: typeStr,
          totalQuantity: totalQuantity,
          status: item.status || (index % 2 === 0 ? '待质检' : '质检通过'), // 模拟状态: 偶数行待质检，奇数行通过
          items: details.map(d => ({
            ...d,
            code: d.itemCode || d.productCode || d.materialCode,
            name: d.itemName || d.productName || d.materialName,
            spec: d.spec || d.specification || d.specModel,
            num: d.quantity || d.purchaseQty || 0,
            unit: d.unit || d.unitName || ''
          }))
        }
      })
    }
  } catch (error) {
    ElMessage.error('获取列表失败')
  } finally {
    setTimeout(() => {
      loading.value = false
    }, 200)
  }
}

// 搜索
const handleQuery = () => {
  searchForm.pageNum = 1
  getList()
}

// 重置
const resetQuery = () => {
  dateRange.value = []
  searchForm.inboundNo = ''
  searchForm.inventoryType = ''
  searchForm.pageNum = 1
  searchForm.pageSize = 10
  getList()
}

// 多选框选中数据
const handleSelectionChange = (selection) => {
  ids.value = selection.map(item => item.id)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

// 标签颜色
const getInventoryTypeTag = (type) => {
  switch (type) {
    case 0: return 'success'
    case 1: return 'warning'
    case 2: return 'info'
    default: return ''
  }
}

// 生成批次号
const handleGenerateBatch = (row) => {
  ElMessage.success('生成批次号成功')
}

// 去质检
const handleQC = (row) => {
  ElMessage.info('跳转到质检页面')
}

// 打印二维码
const handlePrintQR = (row) => {
  ElMessage.info('打印二维码')
}

// 查看批次号
const handleViewBatch = (row) => {
  batchNumber.value = row.batchNumber || '1233' // 从行数据获取批次号
  batchDialogVisible.value = true
}

// 质检结果
const handleQCResult = (row) => {
  ElMessage.info('查看质检结果')
}

// 打开弹窗
const handleDialog = (type, row = null) => {
  if (rawDialogRef.value) {
    rawDialogRef.value.openDialog(type, row)
  }
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该入库单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        const res = await delBusInboundMain(row.id)
        if (res.code === 200) {
          ElMessage.success('删除成功')
          getList()
        }
      } catch (error) {
        ElMessage.error('删除失败')
      }
    })
    .catch(() => {
      ElMessage.info('已取消删除')
    })
}

// 导入
const handleImport = () => {
  upload.title = '入库导入'
  upload.open = true
}

// 下载模板
const importTemplate = () => {
  download('system/user/importTemplate', {}, `user_template_${new Date().getTime()}.xlsx`)
}

// 文件上传中处理
const handleFileUploadProgress = () => {
  upload.isUploading = true
}

// 文件上传成功处理
const handleFileSuccess = (response) => {
  upload.open = false
  upload.isUploading = false
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
  ElMessageBox.alert(
    `<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>${response.msg}</div>`,
    '导入结果',
    { dangerouslyUseHTMLString: true }
  )
  getList()
}

// 提交上传文件
const submitFileForm = () => {
  if (uploadRef.value) {
    uploadRef.value.submit()
  }
}

// 导出
const handleExport = async () => {
  try {
     const params = {
      ...searchForm,
      beginInboundDate: dateRange.value?.[0] || '',
      endInboundDate: dateRange.value?.[1] || ''
    }
    const res = await getBusInboundMainExport(params)
    downloadFile(res)
  } catch (e) {
    console.error(e)
    ElMessage.error('导出失败')
  }
}

// 下载文件
const downloadFile = (axiosRes) => {
  const blob = axiosRes.data || axiosRes
  const fileName = `入库明细_${new Date().getTime()}.xlsx`
  
  if (window.navigator && window.navigator.msSaveOrOpenBlob) {
    window.navigator.msSaveOrOpenBlob(blob, fileName)
  } else {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.style.display = 'none'
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }
  ElMessage.success('导出成功')
}

// 初始化
onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.app-container {
  padding: 20px;
  background-color: var(--el-fill-color-light);
  min-height: 100vh;
}
.search-wrapper {
  margin-bottom: 20px;
  background-color: var(--el-bg-color);
}
.table-wrapper {
  background-color: var(--el-bg-color);
  padding: 20px;
}
.mb8 {
  margin-bottom: 8px;
}
.batch-info{
  margin:50px auto; /*水平居中*/
  text-align: center;
  font-size: 20px;
}
</style>