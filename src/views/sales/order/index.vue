<template>
  <div class="app-container">
    <el-form v-show="showSearch" :model="queryParams" :inline="true" label-width="88px">
      <el-form-item label="创建时间">
        <el-date-picker v-model="range" type="daterange" value-format="YYYY-MM-DD" style="width: 240px" />
      </el-form-item>
      <el-form-item label="订单状态">
        <el-select v-model="queryParams.orderStatus" clearable placeholder="全部" style="width: 100px">
          <el-option label="正常" value="0" />
          <el-option label="作废" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="客户名称"><el-input v-model="queryParams.customerName" clearable style="width: 140px" /></el-form-item>
      <el-form-item label="产品名称"><el-input v-model="productNameQ" clearable style="width: 140px" placeholder="明细产品" /></el-form-item>
      <el-form-item label="车型名称">
        <el-input v-model="vehicleModelQ" clearable style="width: 120px" placeholder="明细车型" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row class="mb8">
      <el-button type="primary" icon="Plus" @click="openForm()">新增</el-button>
      <el-button type="warning" icon="Download" style="float: right" @click="exportX">导出</el-button>
    </el-row>
    <el-alert type="info" :closable="false" show-icon class="mb8"
      title="生产片数、交付片数、退货片数按当前排期暂缓维护，界面已隐藏；后台字段仍保留便于后续对接。" />

    <el-table v-loading="loading" :data="list" border>
      <el-table-column label="订单编号" prop="orderNo" width="130" show-overflow-tooltip />
      <el-table-column label="客户" prop="customerName" min-width="110" show-overflow-tooltip />
      <el-table-column label="产品名称" prop="productNameSummary" min-width="160" show-overflow-tooltip />
      <el-table-column label="实际下单" prop="sumActualOrderQty" width="100" align="right" />
      <el-table-column label="状态" prop="orderStatus" width="88">
        <template #default="s"><el-tag :type="s.row.orderStatus === '0' ? 'success' : 'info'">{{ s.row.orderStatus === '0' ? '正常' : '作废' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="165">
        <template #default="s">{{ parseTime(s.row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="s">
          <el-button link type="primary" @click.stop="openForm(s.row, true)">查看</el-button>
          <el-button link type="primary" @click.stop="openForm(s.row)">修改</el-button>
          <el-button link type="danger" @click.stop="del(s.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="dlgTitle" v-model="open" width="980px" append-to-body destroy-on-close>
      <el-form :model="form" ref="formRef" :rules="rules" label-width="100px" :disabled="viewOnly">
        <el-row :gutter="8">
          <el-col :span="8"><el-form-item label="订单编号" required><el-input v-model="form.orderNo" placeholder="留空则按规则引擎自动生成（SO+日期+流水）" /></el-form-item></el-col>
          <el-col :span="8">
            <el-form-item label="客户简称" prop="customerId">
              <el-input readonly v-model="pickShort" @click="!viewOnly && (custOpen = true)">
                <template #append><el-button @click="custOpen = true" :disabled="viewOnly">选择</el-button></template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8"><el-form-item label="客户编码"><el-input v-model="form.customerCode" disabled /></el-form-item></el-col>
          <el-col :span="8">
            <el-form-item label="客户联系人">
              <el-select v-model="form.contactId" clearable placeholder="请选择" style="width: 100%" @visible-change="(v) => v && loadContacts()">
                <el-option v-for="c in contactOpts" :key="c.id" :label="c.contactName" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8"><el-form-item label="业务员"><el-input v-model="form.salesman" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="订单日期" prop="orderDate"><el-date-picker v-model="form.orderDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="8">
            <el-form-item label="订单状态">
              <el-radio-group v-model="form.orderStatus">
                <el-radio label="0">正常</el-radio>
                <el-radio label="1">作废</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8"><el-form-item label="产品类别"><el-input v-model="form.productCategory" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="备注"><el-input v-model="form.remark" type="textarea" rows="2" /></el-form-item></el-col>
        </el-row>
        <div class="mb8" v-if="!viewOnly">
          <el-button type="primary" size="small" @click="openVehiclePick" :disabled="!form.customerId">一键勾选车型（生成行）</el-button>
          <el-button size="small" @click="addLine">空行</el-button>
          <el-button size="small" @click="suggestAllActual">全部行按公式填实际下单</el-button>
          <span class="hint">公式：客户订单 + 剩余订单 + 安全库存 − 总库存，小于0 时按 0</span>
        </div>
        <el-table :data="form.detailList" border size="small">
          <el-table-column type="index" width="45" />
          <el-table-column label="产品编码"><template #default="s"><el-input v-model="s.row.productCode" :disabled="viewOnly" /></template></el-table-column>
          <el-table-column label="车型" min-width="150">
            <template #default="s">
              <el-select
                v-model="s.row._vehicleId"
                filterable
                clearable
                placeholder="选车型"
                style="width: 100%"
                :disabled="viewOnly || !form.customerId"
                @change="(id) => onOrderLineVehicle(s.row, id)"
              >
                <el-option
                  v-for="v in vehicleOpts"
                  :key="v.id"
                  :label="(v.vehicleName || '') + (v.vehicleCode ? ' / ' + v.vehicleCode : '')"
                  :value="v.id"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="产品名称"><template #default="s"><el-input v-model="s.row.productName" :disabled="viewOnly" /></template></el-table-column>
          <el-table-column label="客户订单(片)" width="115"><template #default="s"><el-input-number v-model="s.row.customerOrderQty" :disabled="viewOnly" :controls="false" /></template></el-table-column>
          <el-table-column label="剩余(片)" width="100"><template #default="s"><el-input-number v-model="s.row.remainingQty" :disabled="viewOnly" :controls="false" /></template></el-table-column>
          <el-table-column label="总库存" width="100"><template #default="s"><el-input-number v-model="s.row.totalInventory" :disabled="viewOnly" :controls="false" /></template></el-table-column>
          <el-table-column label="安全库存" width="100"><template #default="s"><el-input-number v-model="s.row.safetyInventory" :disabled="viewOnly" :controls="false" /></template></el-table-column>
          <el-table-column label="实际下单(片)" width="120"><template #default="s"><el-input-number v-model="s.row.actualOrderQty" :disabled="viewOnly" :controls="false" /></template></el-table-column>
          <el-table-column label="首批交付" width="130"><template #default="s"><el-date-picker v-model="s.row.firstDeliveryDate" type="date" value-format="YYYY-MM-DD" :disabled="viewOnly" /></template></el-table-column>
          <el-table-column label="应收" width="90"><template #default="s"><el-input-number v-model="s.row.receivableAmount" :disabled="viewOnly" :controls="false" /></template></el-table-column>
          <el-table-column label="操作" width="140" v-if="!viewOnly" fixed="right">
            <template #default="s">
              <el-button link type="primary" @click="suggestActual(s.row)">建议量</el-button>
              <el-button link type="danger" @click="form.detailList.splice(s.$index, 1)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="save" v-if="!viewOnly">提交</el-button>
        <el-button type="danger" @click="open = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog title="勾选车型生成订单明细行" v-model="vehDlg" width="520px" append-to-body destroy-on-close>
      <el-checkbox-group v-model="vehPick">
        <div v-for="v in vehicleOpts" :key="v.id" class="veh-line">
          <el-checkbox :label="v.id">{{ (v.vehicleName || '') + (v.vehicleCode ? ' / ' + v.vehicleCode : '') }}</el-checkbox>
        </div>
      </el-checkbox-group>
      <template #footer>
        <el-button @click="vehDlg = false">取消</el-button>
        <el-button type="primary" @click="confirmVehiclePick">确定</el-button>
      </template>
    </el-dialog>

    <CustomerSelectDialog v-model="custOpen" @confirm="onCust" />
  </div>
</template>

<script setup>
/**
 * 销售订单（SO）
 *
 * - 后端：`WmsSalesOrderController` / `WmsSalesOrderServiceImpl`；明细全量替换保存。
 * - 订单号：可空，服务层 `fillOrderNo`（优先远程流水 SALES_ORDER，失败则 SO+yyyyMMdd+本地序号）。
 * - 客户：选客户后清空明细并加载联系人、车型；车型与行字段 `modelName` 对齐（`syncLineVehicleId`）。
 * - 仅前端使用的行字段 `_vehicleId` 在 `save` 时剔除，勿持久化。
 * - 列表展示用汇总字段（如 productNameSummary）提交时删除，避免反写库。
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { parseTime } from '@/utils/ruoyi'
import { listSalesOrder, getSalesOrder, addSalesOrder, updateSalesOrder, delSalesOrder } from '@/api/sales/order'
import { getCustomer, listCustomerVehicles } from '@/api/wms/customer'
import { download } from '@/utils/request'
import CustomerSelectDialog from '@/components/CustomerSelectDialog/index.vue'
import useUserStore from '@/store/modules/user'

// ---------- 列表查询状态 ----------
const userStore = useUserStore()
const loading = ref(false)
const showSearch = ref(true)
const list = ref([])
const total = ref(0)
const range = ref([])
const vehicleModelQ = ref('')
const productNameQ = ref('')
const queryParams = reactive({ pageNum: 1, pageSize: 10, customerName: '', orderStatus: '', params: {} })

const open = ref(false)
const viewOnly = ref(false)
const dlgTitle = ref('')
const custOpen = ref(false)
const contactOpts = ref([])
const vehicleOpts = ref([])
const vehDlg = ref(false)
const vehPick = ref([])
const formRef = ref(null)
const form = reactive({
  id: undefined, orderNo: '', customerId: undefined, customerName: '', customerCode: '', contactId: undefined, contactName: '',
  salesman: '', orderDate: '', orderStatus: '0', productCategory: '', amount: 0, remark: '', detailList: []
})
const rules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  orderDate: [{ required: true, message: '请选择订单日期', trigger: 'change' }]
}
const pickShort = computed(() => form.customerName || '')

// ---------- 明细：实际下单建议量（与界面提示公式一致，纯前端计算） ----------
const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

const suggestActual = (row) => {
  const v = num(row.customerOrderQty) + num(row.remainingQty) + num(row.safetyInventory) - num(row.totalInventory)
  row.actualOrderQty = v > 0 ? v : 0
}

const suggestAllActual = () => {
  (form.detailList || []).forEach((r) => suggestActual(r))
}

// ---------- 客户车型：一键勾选生成空行，避免重复空行 ----------
const loadVehicles = async () => {
  vehicleOpts.value = []
  if (!form.customerId) return
  try {
    const res = await listCustomerVehicles(form.customerId)
    vehicleOpts.value = res.data || []
  } catch (e) {
    console.error(e)
  }
}

const syncLineVehicleId = (row) => {
  const match = vehicleOpts.value.find((v) => v.vehicleName === row.modelName || v.vehicleCode === row.modelName)
  row._vehicleId = match ? match.id : undefined
}

const onOrderLineVehicle = (row, vid) => {
  const v = vehicleOpts.value.find((x) => x.id === vid)
  if (v) {
    row.modelName = v.vehicleName || v.vehicleCode || ''
  } else {
    row.modelName = ''
  }
}

const openVehiclePick = async () => {
  await loadVehicles()
  vehPick.value = []
  vehDlg.value = true
}

const confirmVehiclePick = () => {
  (vehPick.value || []).forEach((vid) => {
    const v = vehicleOpts.value.find((x) => x.id === vid)
    if (!v) return
    if (form.detailList.some((d) => d._vehicleId === vid && !d.productName && !d.productCode)) return
    form.detailList.push({
      productCode: '',
      modelName: v.vehicleName || v.vehicleCode || '',
      productName: '',
      customerOrderQty: null,
      remainingQty: null,
      totalInventory: null,
      safetyInventory: null,
      actualOrderQty: null,
      firstDeliveryDate: null,
      receivableAmount: null,
      _vehicleId: v.id
    })
  })
  vehDlg.value = false
}

// ---------- 列表：日期与明细条件写入 MyBatis params ----------
const buildQuery = () => {
  queryParams.params = { ...queryParams.params }
  if (range.value?.length === 2) {
    queryParams.params.beginTime = range.value[0]
    queryParams.params.endTime = range.value[1]
  } else {
    delete queryParams.params.beginTime
    delete queryParams.params.endTime
  }
  if (vehicleModelQ.value) queryParams.params.vehicleModelName = vehicleModelQ.value
  else delete queryParams.params.vehicleModelName
  if (productNameQ.value) queryParams.params.productName = productNameQ.value
  else delete queryParams.params.productName
}

const getList = async () => {
  loading.value = true
  buildQuery()
  try {
    const res = await listSalesOrder(queryParams)
    list.value = res.rows || []
    total.value = res.total ?? 0
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNum = 1; getList() }
const resetQuery = () => { range.value = []; vehicleModelQ.value = ''; productNameQ.value = ''; queryParams.params = {}; handleQuery() }

const loadContacts = async () => {
  if (!form.customerId) { contactOpts.value = []; return }
  const res = await getCustomer(form.customerId)
  contactOpts.value = res.data?.contactList || []
}

const onCust = async (c) => {
  form.customerId = c.id
  form.customerName = c.shortName || c.customerName
  form.customerCode = c.customerCode
  // 业务员从客户档案带出（优先客户，其次保留当前默认）
  form.salesman = c.salesman || form.salesman || ''
  form.detailList = []
  await loadContacts()
  await loadVehicles()
}

const addLine = () => {
  form.detailList.push({
    productCode: '', modelName: '', productName: '',
    customerOrderQty: null, remainingQty: null, totalInventory: null, safetyInventory: null,
    actualOrderQty: null,
    firstDeliveryDate: null, receivableAmount: null, _vehicleId: undefined
  })
}

const openForm = async (row, view) => {
  viewOnly.value = !!view
  dlgTitle.value = view ? '查看订单' : row ? '修改订单' : '新增订单'
  if (!row) {
    const today = new Date()
    const ds = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    Object.assign(form, { id: undefined, orderNo: '', customerId: undefined, customerName: '', customerCode: '', contactId: undefined, contactName: '',
      salesman: userStore.nickName || '', orderDate: ds, orderStatus: '0', productCategory: '', amount: 0, remark: '', detailList: [] })
    vehicleOpts.value = []
  } else {
    const res = await getSalesOrder(row.id)
    Object.assign(form, res.data, { detailList: res.data.detailList || [] })
    await loadContacts()
    await loadVehicles()
    form.detailList.forEach((d) => syncLineVehicleId(d))
  }
  open.value = true
}

// ---------- 提交：校验客户、补 contactName、剥离 UI 字段 ----------
const save = async () => {
  const ok = await formRef.value.validate().catch(() => false)
  if (!ok) return
  form.contactName = contactOpts.value.find((x) => x.id === form.contactId)?.contactName
  const payload = { ...form }
  delete payload.productNameSummary
  delete payload.sumActualOrderQty
  delete payload.sumProdQty
  delete payload.sumDeliverQty
  delete payload.sumReturnQty
  payload.detailList = (form.detailList || [])
    .map(({ _vehicleId, ...rest }) => rest)
    .filter((r) => r.modelName || r.productCode || r.productName)
  if (!payload.detailList.length) {
    ElMessage.warning('请至少填写一条订单明细')
    return
  }
  try {
    if (form.id) await updateSalesOrder(payload)
    else await addSalesOrder(payload)
    ElMessage.success('保存成功')
    open.value = false
    getList()
  } catch (e) { console.error(e) }
}

const del = (row) => {
  if (!row?.id) return
  ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' }).then(async () => {
    await delSalesOrder(row.id)
    ElMessage.success('已删除')
    getList()
  }).catch(() => {})
}

const exportX = () => {
  buildQuery()
  download('/wms/salesOrder/export', { ...queryParams }, `订单_${Date.now()}.xlsx`)
}

getList()
</script>

<style scoped>
.mb8 { margin-bottom: 8px; }
.hint { margin-left: 8px; color: var(--el-text-color-secondary); font-size: 12px; }
.veh-line { margin-bottom: 6px; }
</style>
