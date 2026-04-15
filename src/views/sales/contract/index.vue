<template>
  <div class="app-container">
    <el-form v-show="showSearch" :model="queryParams" ref="queryRef" :inline="true" label-width="90px">
      <el-form-item label="合同名称" prop="contractName">
        <el-input v-model="queryParams.contractName" placeholder="请输入" clearable style="width: 150px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="合同编号" prop="contractNo">
        <el-input v-model="queryParams.contractNo" placeholder="请输入" clearable style="width: 150px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="queryParams.customerName" placeholder="请输入" clearable style="width: 150px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="createRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="-"
          start-placeholder="开始"
          end-placeholder="结束"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" icon="Plus" @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5" style="text-align: right">
        <el-button type="warning" icon="Download" @click="handleExport">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="list" border>
      <el-table-column label="合同编号" prop="contractNo" width="130" show-overflow-tooltip />
      <el-table-column label="合同名称" prop="contractName" min-width="140" show-overflow-tooltip />
      <el-table-column label="客户" prop="customerName" min-width="120" show-overflow-tooltip />
      <el-table-column label="车型信息" prop="contractDetailSummary" min-width="180" show-overflow-tooltip />
      <el-table-column label="对账周期" min-width="200" show-overflow-tooltip>
        <template #default="s">
          <span>{{ reconColText(s.row) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="contractStatus" width="88">
        <template #default="s">
          <el-tag v-if="s.row.contractStatus === '0'" type="success">正常</el-tag>
          <el-tag v-else type="danger">关闭</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="160">
        <template #default="s">{{ parseTime(s.row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="s">
          <el-button link type="primary" @click="handleView(s.row)">查看</el-button>
          <el-button link type="primary" @click="handleUpdate(s.row)">修改</el-button>
          <el-button link type="danger" @click="handleDelete(s.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="980px" append-to-body destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="108px" :disabled="isView">
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="合同编号" prop="contractNo">
              <el-input v-model="form.contractNo" placeholder="可留空，保存后自动生成" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合同名称" prop="contractName">
              <el-input v-model="form.contractName" placeholder="必填" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户" prop="customerId">
              <el-input v-model="pickerLabel" readonly placeholder="选择客户" @click="!isView && (customerDlg = true)">
                <template #append>
                  <el-button @click="customerDlg = true" :disabled="isView">选择</el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户编码">
              <el-input v-model="form.customerCode" disabled placeholder="来自客户" />
            </el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="合同签订日" prop="contractDate"><el-date-picker v-model="form.contractDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12">
            <el-form-item label="对账月数" prop="reconPeriodMonths">
              <el-select v-model="form.reconPeriodMonths" clearable placeholder="选择几个月一对账" style="width: 100%" :disabled="isView">
                <el-option v-for="n in reconMonthChoices" :key="n" :label="`${n}个月`" :value="n" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="对账日期区间">
              <span class="hint">{{ reconIntervalHint }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="付款周期"><el-date-picker v-model="form.paymentCycleDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" placeholder="可选" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="对账基准日"><el-date-picker v-model="form.reconDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" placeholder="可选" /></el-form-item></el-col>
          <el-col :span="12">
            <el-form-item label="合同状态">
              <el-radio-group v-model="form.contractStatus">
                <el-radio label="0">正常</el-radio>
                <el-radio label="1">关闭</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="业务员"><el-input v-model="form.salesman" placeholder="默认当前用户可改" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="合同金额"><el-input-number v-model="form.contractAmount" :min="0" :precision="2" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="24">
            <el-form-item label="上传附件">
              <FileUpload v-model="form.attachmentUrl" :limit="5" :file-size="20" :disabled="isView" />
            </el-form-item>
          </el-col>
          <el-col :span="24"><el-form-item label="备注"><el-input v-model="form.remark" type="textarea" rows="2" /></el-form-item></el-col>
        </el-row>

        <div class="detail-toolbar" v-if="!isView">
          <el-button type="primary" size="small" @click="openVehicleBatchDlg" :disabled="!form.customerId">从客户车型勾选添加</el-button>
          <el-button size="small" @click="addDetailLine">空行</el-button>
        </div>
        <el-table :data="form.detailList" border size="small" class="mb8">
          <el-table-column type="index" label="#" width="45" />
          <el-table-column label="车型" min-width="160">
            <template #default="s">
              <el-select
                v-model="s.row.customerVehicleId"
                filterable
                clearable
                placeholder="选车型"
                style="width: 100%"
                :disabled="isView || !form.customerId"
                @change="(v) => onDetailVehicle(s.row, v)"
              >
                <el-option
                  v-for="v in vehicleOptions"
                  :key="v.id"
                  :label="(v.vehicleName || '') + (v.vehicleCode ? ' / ' + v.vehicleCode : '')"
                  :value="v.id"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="产品编码" min-width="110"><template #default="s"><el-input v-model="s.row.productCode" :disabled="isView" /></template></el-table-column>
          <el-table-column label="产品名称" min-width="120"><template #default="s"><el-input v-model="s.row.productName" :disabled="isView" /></template></el-table-column>
          <el-table-column label="数量" width="110"><template #default="s"><el-input-number v-model="s.row.quantity" :disabled="isView" :controls="false" style="width: 100%" /></template></el-table-column>
          <el-table-column label="备注" min-width="90"><template #default="s"><el-input v-model="s.row.remark" :disabled="isView" /></template></el-table-column>
          <el-table-column label="操作" width="72" v-if="!isView">
            <template #default="s"><el-button link type="danger" @click="form.detailList.splice(s.$index, 1)">删</el-button></template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submit" v-if="!isView">提交</el-button>
        <el-button type="danger" @click="open = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog title="勾选客户车型加入合同明细" v-model="vehicleBatchOpen" width="520px" append-to-body destroy-on-close>
      <p v-if="!form.customerId" class="hint">请先选择客户</p>
      <el-checkbox-group v-else v-model="vehicleBatchPick">
        <div v-for="v in vehicleOptions" :key="v.id" class="veh-line">
          <el-checkbox :label="v.id">{{ (v.vehicleName || '') + (v.vehicleCode ? ' / ' + v.vehicleCode : '') }}</el-checkbox>
        </div>
      </el-checkbox-group>
      <template #footer>
        <el-button @click="vehicleBatchOpen = false">取消</el-button>
        <el-button type="primary" @click="confirmVehicleBatch">确定</el-button>
      </template>
    </el-dialog>

    <CustomerSelectDialog v-model="customerDlg" @confirm="onCustomer" />
  </div>
</template>

<script setup>
/**
 * 销售合同
 *
 * - 后端：`WmsSalesContractController`；对账区间由 `WmsSalesContractServiceImpl#applyReconciliationPeriod` 在保存时写入。
 * - 前端 `reconIntervalHint` / `reconEndYmd` 与后端「合同日 + N 个月 − 1 天」应对齐，便于审查预览与落库一致。
 * - 明细 `customerVehicleId` 关联客户车型；提交前过滤空行并重算 lineNo。
 * - 删除仅展示字段 contractDetailSummary、customerName，避免覆盖后端汇总。
 */
import { ref, reactive, computed, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { parseTime } from '@/utils/ruoyi'
import { listSalesContract, getSalesContract, addSalesContract, updateSalesContract, delSalesContract } from '@/api/sales/contract'
import { listCustomerVehicles } from '@/api/wms/customer'
import { download } from '@/utils/request'
import CustomerSelectDialog from '@/components/CustomerSelectDialog/index.vue'
import useUserStore from '@/store/modules/user'

const { proxy } = getCurrentInstance()
// ---------- 列表 / 弹窗状态 ----------
const userStore = useUserStore()
const loading = ref(false)
const showSearch = ref(true)
const list = ref([])
const total = ref(0)
const open = ref(false)
const title = ref('')
const isView = ref(false)
const customerDlg = ref(false)
const createRange = ref([])
const vehicleOptions = ref([])
const vehicleBatchOpen = ref(false)
const vehicleBatchPick = ref([])

const reconMonthChoices = Array.from({ length: 24 }, (_, i) => i + 1)

// ---------- 查询参数（创建时间进 params.beginCreateTime/endCreateTime） ----------
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  contractName: '',
  contractNo: '',
  customerName: '',
  params: {}
})

const formRef = ref(null)
const form = reactive({
  id: undefined,
  contractNo: '',
  contractName: '',
  customerId: undefined,
  customerShortName: '',
  customerCode: '',
  paymentCycleDate: null,
  contractDate: null,
  contractStatus: '0',
  salesman: '',
  contractAmount: 0,
  attachmentUrl: '',
  reconDate: null,
  reconPeriodMonths: undefined,
  reconPeriodStart: null,
  reconPeriodEnd: null,
  reconCycle: '',
  remark: '',
  detailList: []
})

const pickerLabel = computed(() => form.customerShortName || '')

const rules = {
  contractName: [{ required: true, message: '必填', trigger: 'blur' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  contractDate: [{ required: true, message: '请选择合同签订日', trigger: 'change' }],
  reconPeriodMonths: [{ required: true, message: '请选择对账月数', trigger: 'change' }]
}

function formatYmd(d) {
  if (!d) return ''
  const x = new Date(d)
  if (Number.isNaN(x.getTime())) return ''
  const y = x.getFullYear()
  const m = String(x.getMonth() + 1).padStart(2, '0')
  const day = String(x.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 与后端一致：起点=合同日，终点=合同日+N个月-1天 */
function reconEndYmd(contractYmd, months) {
  if (!contractYmd || !months) return ''
  const [y, m, day] = contractYmd.split('-').map(Number)
  const start = new Date(y, m - 1, day)
  const end = new Date(y, m - 1 + months, day)
  end.setDate(end.getDate() - 1)
  return formatYmd(end)
}

const reconIntervalHint = computed(() => {
  if (form.reconCycle && !form.reconPeriodMonths) return form.reconCycle
  if (!form.contractDate || !form.reconPeriodMonths) return '请选择合同签订日与对账月数后自动计算'
  const end = reconEndYmd(form.contractDate, form.reconPeriodMonths)
  return `${form.contractDate} 至 ${end}（保存后写入对账区间）`
})

const loadVehiclesForCustomer = async (customerId) => {
  vehicleOptions.value = []
  if (!customerId) return
  try {
    const res = await listCustomerVehicles(customerId)
    vehicleOptions.value = res.data || []
  } catch (e) {
    console.error(e)
  }
}

const onDetailVehicle = (row, vid) => {
  const v = vehicleOptions.value.find((x) => x.id === vid)
  if (v) {
    row.customerVehicleId = v.id
    row.vehicleCode = v.vehicleCode
    row.vehicleName = v.vehicleName
  } else {
    row.vehicleCode = ''
    row.vehicleName = ''
  }
}

const addDetailLine = () => {
  form.detailList.push({
    id: undefined,
    customerVehicleId: undefined,
    vehicleCode: '',
    vehicleName: '',
    productCode: '',
    productName: '',
    quantity: null,
    remark: ''
  })
}

const openVehicleBatchDlg = async () => {
  if (!form.customerId) return
  await loadVehiclesForCustomer(form.customerId)
  vehicleBatchPick.value = form.detailList.map((d) => d.customerVehicleId).filter(Boolean)
  vehicleBatchOpen.value = true
}

const confirmVehicleBatch = () => {
  const ids = vehicleBatchPick.value || []
  ids.forEach((vid) => {
    if (form.detailList.some((d) => d.customerVehicleId === vid)) return
    const v = vehicleOptions.value.find((x) => x.id === vid)
    if (!v) return
    form.detailList.push({
      id: undefined,
      customerVehicleId: v.id,
      vehicleCode: v.vehicleCode,
      vehicleName: v.vehicleName,
      productCode: '',
      productName: '',
      quantity: null,
      remark: ''
    })
  })
  vehicleBatchOpen.value = false
}

const reconColText = (row) => {
  if (row.reconCycle) return row.reconCycle
  if (row.reconPeriodMonths && row.reconPeriodStart && row.reconPeriodEnd) {
    const a = parseTime(row.reconPeriodStart, '{y}-{m}-{d}')
    const b = parseTime(row.reconPeriodEnd, '{y}-{m}-{d}')
    return `${row.reconPeriodMonths}个月（${a} 至 ${b}）`
  }
  if (row.reconPeriodMonths) return `${row.reconPeriodMonths}个月`
  return '—'
}

const getList = async () => {
  loading.value = true
  queryParams.params = { ...queryParams.params }
  if (createRange.value && createRange.value.length === 2) {
    queryParams.params.beginCreateTime = createRange.value[0]
    queryParams.params.endCreateTime = createRange.value[1]
  } else {
    delete queryParams.params.beginCreateTime
    delete queryParams.params.endCreateTime
  }
  try {
    const res = await listSalesContract(queryParams)
    list.value = res.rows || []
    total.value = res.total ?? 0
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}
const resetQuery = () => {
  createRange.value = []
  queryParams.params = {}
  proxy.resetForm('queryRef')
  handleQuery()
}

const resetFormLocal = () => {
  form.id = undefined
  form.contractNo = ''
  form.contractName = ''
  form.customerId = undefined
  form.customerShortName = ''
  form.customerCode = ''
  form.paymentCycleDate = null
  // 新增默认今天，便于对账周期预览与保存
  form.contractDate = formatYmd(new Date())
  form.contractStatus = '0'
  form.salesman = userStore.nickName || userStore.name || ''
  form.contractAmount = 0
  form.attachmentUrl = ''
  form.reconDate = null
  form.reconPeriodMonths = undefined
  form.reconPeriodStart = null
  form.reconPeriodEnd = null
  form.reconCycle = ''
  form.remark = ''
  form.detailList = []
  vehicleOptions.value = []
}

const handleAdd = () => {
  resetFormLocal()
  isView.value = false
  title.value = '新增合同'
  open.value = true
}

const loadDetail = async (row) => {
  const res = await getSalesContract(row.id)
  const d = res.data
  Object.assign(form, d)
  form.detailList = Array.isArray(d.detailList) ? d.detailList.map((x) => ({ ...x })) : []
  await loadVehiclesForCustomer(d.customerId)
}

const handleUpdate = async (row) => {
  resetFormLocal()
  isView.value = false
  title.value = '修改合同'
  await loadDetail(row)
  open.value = true
}

const handleView = async (row) => {
  resetFormLocal()
  isView.value = true
  title.value = '查看合同'
  await loadDetail(row)
  open.value = true
}

const onCustomer = async (c) => {
  form.customerId = c.id
  form.customerShortName = c.shortName || c.customerName || ''
  form.customerCode = c.customerCode
  // 业务员从客户档案带出（优先客户，其次保留当前默认）
  form.salesman = c.salesman || form.salesman || ''
  form.detailList = []
  await loadVehiclesForCustomer(c.id)
}

// ---------- 提交：表单校验、strip汇总字段、明细 lineNo ----------
const submit = () => {
  formRef.value.validate(async (ok) => {
    if (!ok) return
    const payload = { ...form }
    payload.contractAmount = payload.contractAmount ?? 0
    delete payload.contractDetailSummary
    delete payload.customerName
    payload.detailList = (form.detailList || []).filter((r) => r.vehicleName || r.productName || r.productCode)
    if (!payload.detailList.length) {
      ElMessage.warning('请至少填写一条合同明细')
      return
    }
    let line = 1
    payload.detailList.forEach((r) => {
      r.lineNo = line++
    })
    try {
      if (form.id) await updateSalesContract(payload)
      else await addSalesContract(payload)
      ElMessage.success('保存成功')
      open.value = false
      getList()
    } catch (e) {
      console.error(e)
    }
  })
}

const handleDelete = (row) => {
  if (!row?.id) return
  ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' })
    .then(async () => {
      await delSalesContract(row.id)
      ElMessage.success('已删除')
      getList()
    })
    .catch(() => {})
}

const handleExport = () => {
  download('/wms/salesContract/export', { ...queryParams }, `合同_${new Date().getTime()}.xlsx`)
}

getList()
</script>

<style scoped>
.detail-toolbar {
  margin-bottom: 8px;
}
.hint {
  color: var(--el-text-color-secondary);
  font-size: 13px;
}
.veh-line {
  margin-bottom: 6px;
}
</style>
