<template>
  <div class="app-container">
    <el-form :inline="true" v-show="showSearch">
      <el-form-item label="创建时间"><el-date-picker v-model="range" type="daterange" value-format="YYYY-MM-DD" style="width: 240px" /></el-form-item>
      <el-form-item label="批次号"><el-input v-model="queryParams.batchNo" clearable style="width: 140px" placeholder="BH…" /></el-form-item>
      <el-form-item label="客户"><el-select v-model="queryParams.customerId" clearable filterable placeholder="请选择" style="width: 180px">
        <el-option v-for="c in customerOpts" :key="c.id" :label="c.shortName || c.customerName" :value="c.id" />
      </el-select></el-form-item>
      <el-form-item><el-button type="primary" @click="q">查询</el-button><el-button @click="reset">重置</el-button></el-form-item>
    </el-form>
    <el-row class="mb8">
      <el-button type="primary" icon="Plus" @click="open()">新增</el-button>
      <el-button type="warning" icon="Download" style="float:right" @click="exp">导出</el-button>
    </el-row>
    <el-table v-loading="loading" :data="rows" border>
      <el-table-column label="发货单号" prop="deliveryNo" width="130" show-overflow-tooltip />
      <el-table-column label="批次号" prop="batchNo" width="130" show-overflow-tooltip />
      <el-table-column label="客户" prop="customerShortName" min-width="120" show-overflow-tooltip />
      <el-table-column label="发货数量(片)" prop="totalQtyPieces" width="120" align="right" />
      <el-table-column label="状态" prop="docStatus" width="90">
        <template #default="s"><el-tag :type="s.row.docStatus === '0' ? 'success' : 'info'">{{ s.row.docStatus === '0' ? '正常' : '作废' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="165">
        <template #default="s">{{ parseTime(s.row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="s">
          <el-button link type="primary" @click="open(s.row, true)">查看</el-button>
          <el-button link type="warning" @click="open(s.row)">修改</el-button>
          <el-button link type="danger" @click="remove(s.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="load" />

    <el-dialog :title="title" v-model="vis" width="1040px" append-to-body destroy-on-close>
      <el-form ref="formRef" :model="f" :rules="rules" label-width="108px" :disabled="view">
        <el-row :gutter="8">
          <el-col :span="12"><el-form-item label="发货单号"><el-input v-model="f.deliveryNo" placeholder="可留空自动生成" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="批次号"><el-input v-model="f.batchNo" placeholder="可留空，保存生成 BH+日期+序号" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="发货日期" prop="deliveryDate"><el-date-picker v-model="f.deliveryDate" type="date" value-format="YYYY-MM-DD" style="width:100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="客户简称" prop="customerId"><el-input readonly v-model="f.customerShortName" @click="!view && (cg=true)"><template #append><el-button @click="cg=true" :disabled="view">选择</el-button></template></el-input></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="关联合同"><el-select v-model="f.contractId" clearable filterable placeholder="选客户后可选" style="width:100%">
            <el-option v-for="x in contractOpts" :key="x.id" :label="x.contractNo" :value="x.id" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="本单合计(片)"><el-input :model-value="f.totalQtyPieces" disabled /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="申请人"><el-input v-model="f.applicantName" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="审核人"><el-input v-model="f.auditorName" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="关闭人"><el-input v-model="f.closerName" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="收货人"><el-input v-model="f.consignee" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="收货人电话"><el-input v-model="f.consigneePhone" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="收货地址"><el-input v-model="f.deliveryAddress" /></el-form-item></el-col>
          <el-col :span="12">
            <el-form-item label="单据状态">
              <el-radio-group v-model="f.docStatus"><el-radio label="0">正常</el-radio><el-radio label="1">作废</el-radio></el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="委派/买货"><el-input v-model="f.orderOrApplyRef" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="备注"><el-input v-model="f.remark" type="textarea" rows="2" /></el-form-item></el-col>
        </el-row>
        <div class="mb6" v-if="!view">
          <el-button type="primary" size="small" @click="fillFromContract" :disabled="!f.contractId">从合同明细带入</el-button>
          <el-button type="primary" size="small" @click="addDet">新增发货行</el-button>
          <span class="hint">按「包」填写包数与片/包，保存时自动换算为片数；填写可用库存则不可超发</span>
        </div>
        <el-table :data="f.detailList" border size="small">
          <el-table-column label="仓库" min-width="90"><template #default="s"><el-input v-model="s.row.warehouseName" :disabled="view" /></template></el-table-column>
          <el-table-column label="车型" min-width="100"><template #default="s"><el-input v-model="s.row.vehicleModel" :disabled="view" /></template></el-table-column>
          <el-table-column label="零件号" min-width="90"><template #default="s"><el-input v-model="s.row.partNo" :disabled="view" /></template></el-table-column>
          <el-table-column label="产品编码" min-width="100"><template #default="s"><el-input v-model="s.row.productCode" :disabled="view" /></template></el-table-column>
          <el-table-column label="产品名称" min-width="100"><template #default="s"><el-input v-model="s.row.productName" :disabled="view" /></template></el-table-column>
          <el-table-column label="包数" width="100"><template #default="s"><el-input-number v-model="s.row.packageCount" :disabled="view" :controls="false" /></template></el-table-column>
          <el-table-column label="片/包" width="100"><template #default="s"><el-input-number v-model="s.row.piecesPerPackage" :disabled="view" :controls="false" /></template></el-table-column>
          <el-table-column label="发货片数" width="100" align="right">
            <template #default="s">
              <span>{{ linePieces(s.row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="可用库存(片)" width="120"><template #default="s"><el-input-number v-model="s.row.availableStock" :disabled="view" :controls="false" /></template></el-table-column>
          <el-table-column label="操作" width="60" v-if="!view"><template #default="s"><el-button link type="danger" @click="f.detailList.splice(s.$index,1)">删</el-button></template></el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="save" v-if="!view">提交</el-button>
        <el-button type="danger" @click="vis=false">关闭</el-button>
      </template>
    </el-dialog>
    <CustomerSelectDialog v-model="cg" @confirm="onC" />
  </div>
</template>

<script setup>
/**
 * 发货管理
 *
 * - 后端：`WmsDeliveryNoticeServiceImpl` 生成 FH/BH 单号、明细 quantity=包数×片/包、校验不超可用库存；正常单校验允许发货。
 * - 前端：单据「正常」时先 `checkAllowShip`，与后台 `assertCustomerAllowShip` 一致。
 * - 关联合同：选客户后 `listSalesContract` 仅 status=0；`fillFromContract` 追加行需再填包数。
 * - 提交删除只读汇总字段 totalQtyPieces（由后台重算）。
 */
import { ref, reactive, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { parseTime } from '@/utils/ruoyi'
import { listDeliveryNotice, getDeliveryNotice, addDeliveryNotice, updateDeliveryNotice, delDeliveryNotice } from '@/api/sales/delivery'
import { listSalesContract, getSalesContract } from '@/api/sales/contract'
import { customerSelect, checkAllowShip } from '@/api/wms/customer'
import { download } from '@/utils/request'
import CustomerSelectDialog from '@/components/CustomerSelectDialog/index.vue'
import useUserStore from '@/store/modules/user'

const todayYmd = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ---------- 列表与表单状态（f 为弹窗主对象） ----------
const userStore = useUserStore()
const showSearch = ref(true)
const loading = ref(false)
const rows = ref([])
const total = ref(0)
const range = ref([])
const queryParams = reactive({ pageNum: 1, pageSize: 10, batchNo: '', customerId: undefined, params: {} })
const customerOpts = ref([])
const contractOpts = ref([])
const vis = ref(false)
const view = ref(false)
const title = ref('')
const cg = ref(false)
const formRef = ref(null)

const f = reactive({
  id: undefined, deliveryNo: '', batchNo: '', deliveryDate: '', customerId: undefined, customerShortName: '', orderOrApplyRef: '',
  contractId: undefined, contractNo: '', applicantUserId: undefined, applicantName: '', auditorName: '', closerName: '',
  consignee: '', consigneePhone: '', deliveryAddress: '', docStatus: '0', remark: '', totalQtyPieces: undefined, detailList: []
})
const rules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  deliveryDate: [{ required: true, message: '请选择发货日期', trigger: 'change' }],
  consignee: [{ required: true, message: '请填写收货人', trigger: 'blur' }]
}

// 合同下拉变更时同步展示用 contractNo
watch(() => f.contractId, (id) => {
  const x = contractOpts.value.find((t) => t.id === id)
  f.contractNo = x ? x.contractNo : ''
})

const loadContracts = async () => {
  if (!f.customerId) {
    contractOpts.value = []
    return
  }
  const res = await listSalesContract({ pageNum: 1, pageSize: 500, customerId: f.customerId, contractStatus: '0' })
  contractOpts.value = res.rows || []
}

const loadCust = async () => {
  const res = await customerSelect()
  const raw = res && res.data !== undefined ? res.data : res
  customerOpts.value = Array.isArray(raw) ? raw : []
}

const syncContractNo = () => {
  const x = contractOpts.value.find((t) => String(t.id) === String(f.contractId))
  f.contractNo = x ? x.contractNo : ''
}

const buildQ = () => {
  queryParams.params = {}
  if (range.value?.length === 2) {
    queryParams.params.beginTime = range.value[0]
    queryParams.params.endTime = range.value[1]
  }
}

const load = async () => {
  loading.value = true
  buildQ()
  try {
    const res = await listDeliveryNotice(queryParams)
    rows.value = res.rows || []
    total.value = res.total ?? 0
  } finally { loading.value = false }
}

const q = () => { queryParams.pageNum = 1; load() }
const reset = () => { range.value = []; queryParams.batchNo = ''; queryParams.customerId = undefined; q() }

const onC = async (c) => {
  f.customerId = c.id
  f.customerShortName = c.shortName || c.customerName
  f.contractId = undefined
  f.contractNo = ''
  await loadContracts()
}

const linePieces = (row) => {
  const p = Number(row.packageCount)
  const per = Number(row.piecesPerPackage)
  if (Number.isFinite(p) && Number.isFinite(per)) return (p * per).toFixed(0)
  const q = Number(row.quantity)
  return Number.isFinite(q) ? String(q) : '—'
}

const addDet = () => f.detailList.push({
  warehouseName: '', vehicleModel: '', partNo: '', productCode: '', productName: '', specModel: '',
  packageCount: null, piecesPerPackage: null, quantity: null, availableStock: null, unit: '片'
})

const fillFromContract = async () => {
  if (!f.contractId) return
  try {
    const res = await getSalesContract(f.contractId)
    const lines = res.data?.detailList || []
    if (!lines.length) {
      ElMessage.info('该合同无明细')
      return
    }
    lines.forEach((d) => {
      f.detailList.push({
        warehouseName: '',
        vehicleModel: d.vehicleName || '',
        partNo: '',
        productCode: d.productCode || '',
        productName: d.productName || '',
        specModel: '',
        packageCount: null,
        piecesPerPackage: null,
        quantity: null,
        availableStock: null,
        unit: '片',
        remark: d.remark || ''
      })
    })
    ElMessage.success('已追加合同明细行，请填写包数/片每包')
  } catch (e) {
    console.error(e)
  }
}

const open = async (row, isView) => {
  view.value = !!isView
  title.value = isView ? '查看发货单' : row ? '修改发货单' : '新增发货单'
  if (!row) {
    Object.assign(f, { id: undefined, deliveryNo: '', batchNo: '', deliveryDate: todayYmd(), customerId: undefined, customerShortName: '', orderOrApplyRef: '',
      contractId: undefined, contractNo: '', applicantName: userStore.nickName || userStore.name || '', auditorName: '', closerName: '',
      consignee: '', consigneePhone: '', deliveryAddress: '', docStatus: '0', remark: '', totalQtyPieces: undefined, detailList: [] })
  } else {
    const res = await getDeliveryNotice(row.id)
    Object.assign(f, res.data, { detailList: res.data.detailList || [] })
    await loadContracts()
    syncContractNo()
  }
  vis.value = true
}

// 保存：客户必填；正常单先发允许发货校验；payload 去掉 totalQtyPieces
const save = async () => {
  const ok = await formRef.value.validate().catch(() => false)
  if (!ok) return
  const detailList = (f.detailList || []).filter((r) => r.productCode || r.productName || r.vehicleModel)
  if (!detailList.length) {
    ElMessage.warning('请至少填写一条发货明细')
    return
  }
  const normal = !f.docStatus || f.docStatus === '0'
  if (normal) {
    try {
      await checkAllowShip(f.customerId)
    } catch {
      return
    }
  }
  const payload = { ...f, detailList: detailList.map((x) => ({ ...x })) }
  delete payload.totalQtyPieces
  try {
    if (f.id) await updateDeliveryNotice(payload)
    else await addDeliveryNotice(payload)
    ElMessage.success('保存成功')
    vis.value = false
    load()
  } catch (e) { console.error(e) }
}

const remove = (row) => {
  if (!row?.id) return
  ElMessageBox.confirm('确认删除？').then(async () => {
    await delDeliveryNotice(row.id)
    ElMessage.success('已删除')
    load()
  }).catch(() => {})
}

const exp = () => { buildQ(); download('/wms/deliveryNotice/export', { ...queryParams }, `发货_${Date.now()}.xlsx`) }

loadCust()
load()
</script>

<style scoped>
.mb6 { margin-bottom: 6px; }
.mb8 { margin-bottom: 8px; }
.hint { margin-left: 8px; color: var(--el-text-color-secondary); font-size: 12px; }
</style>
