<template>
  <div class="app-container">
    <el-form :inline="true" v-show="showSearch">
      <el-form-item label="创建时间"><el-date-picker v-model="range" type="daterange" value-format="YYYY-MM-DD" style="width:240px" /></el-form-item>
      <el-form-item label="批次号"><el-input v-model="queryParams.batchNo" clearable style="width: 140px" /></el-form-item>
      <el-form-item label="客户"><el-select v-model="queryParams.customerId" clearable filterable placeholder="请选择" style="width:180px">
        <el-option v-for="c in customerOpts" :key="c.id" :label="c.shortName || c.customerName" :value="c.id" />
      </el-select></el-form-item>
      <el-form-item><el-button type="primary" @click="q">查询</el-button><el-button @click="reset">重置</el-button></el-form-item>
    </el-form>
    <el-row class="mb8">
      <el-button type="primary" icon="Plus" @click="open()">新增</el-button>
      <el-button type="warning" icon="Download" style="float:right" @click="exp">导出</el-button>
    </el-row>
    <el-table v-loading="loading" :data="rows" border>
      <el-table-column label="退货单号" prop="returnNo" width="130" show-overflow-tooltip />
      <el-table-column label="批次号" prop="batchNo" width="130" show-overflow-tooltip />
      <el-table-column label="客户" prop="customerShortName" min-width="120" show-overflow-tooltip />
      <el-table-column label="退货数量(片)" prop="returnQtySummary" width="120" align="right" />
      <el-table-column label="退货原因" prop="returnReason" min-width="120" show-overflow-tooltip />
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

    <el-dialog :title="title" v-model="vis" width="920px" append-to-body destroy-on-close>
      <el-form ref="formRef" :model="f" :rules="rules" label-width="100px" :disabled="view">
        <el-row :gutter="8">
          <el-col :span="12"><el-form-item label="退货单号"><el-input v-model="f.returnNo" placeholder="可留空自动生成" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="退货日期" prop="returnDate"><el-date-picker v-model="f.returnDate" type="date" value-format="YYYY-MM-DD" style="width:100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="客户" prop="customerId"><el-input readonly v-model="f.customerShortName" @click="!view&&(cg=true)"><template #append><el-button @click="cg=true" :disabled="view">选择</el-button></template></el-input></el-form-item></el-col>
          <el-col :span="12">
            <el-form-item label="批次号" prop="batchNo">
              <el-select
                v-model="f.batchNo"
                filterable
                allow-create
                default-first-option
                clearable
                placeholder="选历史批次或手输"
                style="width:100%"
                @change="refreshTrace"
              >
                <el-option v-for="b in batchOpts" :key="b" :label="b" :value="b" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="traceText">
            <el-form-item label="批次追溯"><span class="trace">{{ traceText }}</span></el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="申请人"><el-input v-model="f.applicantName" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="审核人"><el-input v-model="f.auditorName" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="退货原因" prop="returnReason"><el-input v-model="f.returnReason" placeholder="简述" /></el-form-item></el-col>
          <el-col :span="12">
            <el-form-item label="审批状态">
              <el-select v-model="f.approveStatus" style="width:100%">
                <el-option label="待审核" value="0" />
                <el-option label="已通过" value="1" />
                <el-option label="已驳回" value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单据状态">
              <el-radio-group v-model="f.docStatus"><el-radio label="0">正常</el-radio><el-radio label="1">作废</el-radio></el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24"><el-form-item label="备注"><el-input v-model="f.remark" type="textarea" rows="2" /></el-form-item></el-col>
        </el-row>
        <el-button type="primary" size="small" class="mb6" @click="addLine" v-if="!view">新增退货明细（片）</el-button>
        <el-table :data="f.detailList" border size="small">
          <el-table-column label="零件号"><template #default="s"><el-input v-model="s.row.partNo" :disabled="view" /></template></el-table-column>
          <el-table-column label="产品编码"><template #default="s"><el-input v-model="s.row.productCode" :disabled="view" /></template></el-table-column>
          <el-table-column label="产品名称"><template #default="s"><el-input v-model="s.row.productName" :disabled="view" /></template></el-table-column>
          <el-table-column label="规格型号"><template #default="s"><el-input v-model="s.row.specModel" :disabled="view" /></template></el-table-column>
          <el-table-column label="数量(片)" width="110"><template #default="s"><el-input-number v-model="s.row.quantity" :disabled="view" :controls="false" @change="refreshTrace" /></template></el-table-column>
          <el-table-column label="单位"><template #default="s"><el-input v-model="s.row.unit" :disabled="view" /></template></el-table-column>
          <el-table-column label="操作" v-if="!view"><template #default="s"><el-button link type="danger" @click="f.detailList.splice(s.$index,1); refreshTrace()">删除</el-button></template></el-table-column>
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
 * 销售退货
 *
 * - 批次号：来自 `listDeliveryBatchNos` 或手输；`getReturnBatchTrace` 展示已发/已退/可退（excludeId 排除本单）。
 * - 后台 `WmsSalesReturnServiceImpl#validateBatchReturn` 保存时再次校验不超可退。
 * - returnQtySummary 为列表汇总，提交删除。
 */
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { parseTime } from '@/utils/ruoyi'
import { listSalesReturn, getSalesReturn, addSalesReturn, updateSalesReturn, delSalesReturn, getReturnBatchTrace } from '@/api/sales/return'
import { listDeliveryBatchNos } from '@/api/sales/delivery'
import { customerSelect } from '@/api/wms/customer'
import { download } from '@/utils/request'
import CustomerSelectDialog from '@/components/CustomerSelectDialog/index.vue'
import useUserStore from '@/store/modules/user'

const userStore = useUserStore()

const todayYmd = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ---------- 列表 / 弹窗 / 批次追溯文案 ----------
const showSearch = ref(true)
const loading = ref(false)
const rows = ref([])
const total = ref(0)
const range = ref([])
const queryParams = reactive({ pageNum: 1, pageSize: 10, customerId: undefined, batchNo: '', params: {} })
const customerOpts = ref([])
const batchOpts = ref([])
const vis = ref(false)
const view = ref(false)
const title = ref('')
const cg = ref(false)
const traceText = ref('')
const formRef = ref(null)

const f = reactive({
  id: undefined, returnNo: '', returnDate: '', customerId: undefined, customerShortName: '', batchNo: '',
  applicantName: '', auditorName: '', approveStatus: '0', returnReason: '', docStatus: '0', remark: '', detailList: []
})
const rules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  returnDate: [{ required: true, message: '请选择退货日期', trigger: 'change' }],
  batchNo: [{ required: true, message: '请填写批次号', trigger: ['change', 'blur'] }],
  returnReason: [{ required: true, message: '请填写退货原因', trigger: 'blur' }]
}

/** 打开弹窗或换客户时加载该客户历史发货批次号 */
const loadBatchOpts = async () => {
  batchOpts.value = []
  if (!f.customerId) return
  try {
    const res = await listDeliveryBatchNos(f.customerId)
    const raw = res && res.data !== undefined ? res.data : res
    batchOpts.value = Array.isArray(raw) ? raw : []
  } catch (e) {
    console.error(e)
  }
}

/** 批次或明细数量变化时刷新追溯条（编辑态带 id 排除本单已退量） */
const refreshTrace = async () => {
  traceText.value = ''
  if (!f.batchNo) return
  try {
    const res = await getReturnBatchTrace(f.batchNo, f.id)
    const d = res.data || {}
    const shipped = d.shipped != null ? String(d.shipped) : '0'
    const returned = d.returned != null ? String(d.returned) : '0'
    const remain = d.remain != null ? String(d.remain) : '0'
    traceText.value = `本批次已发 ${shipped} 片，已退 ${returned} 片，当前可退上限 ${remain} 片（不含本单时统计）`
  } catch (e) {
    console.error(e)
  }
}

const loadOpts = async () => {
  const c = await customerSelect()
  const raw = c && c.data !== undefined ? c.data : c
  customerOpts.value = Array.isArray(raw) ? raw : []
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
    const res = await listSalesReturn(queryParams)
    rows.value = res.rows || []
    total.value = res.total ?? 0
  } finally { loading.value = false }
}

const q = () => { queryParams.pageNum = 1; load() }
const reset = () => { range.value = []; queryParams.customerId = undefined; queryParams.batchNo = ''; q() }

const onC = async (c) => {
  f.customerId = c.id
  f.customerShortName = c.shortName || c.customerName
  await loadBatchOpts()
  await refreshTrace()
}

const addLine = () => {
  f.detailList.push({ partNo: '', productCode: '', productName: '', specModel: '', quantity: null, unit: '片' })
  refreshTrace()
}

const open = async (row, isView) => {
  view.value = !!isView
  title.value = isView ? '查看退货' : row ? '修改退货' : '新增退货'
  traceText.value = ''
  if (!row) {
    Object.assign(f, { id: undefined, returnNo: '', returnDate: todayYmd(), customerId: undefined, customerShortName: '', batchNo: '',
      applicantName: userStore.nickName || userStore.name || '', auditorName: '', approveStatus: '0', returnReason: '', docStatus: '0', remark: '', detailList: [] })
    batchOpts.value = []
  } else {
    const res = await getSalesReturn(row.id)
    Object.assign(f, res.data, { detailList: res.data.detailList || [] })
    await loadBatchOpts()
    await refreshTrace()
  }
  vis.value = true
}

const save = async () => {
  const ok = await formRef.value.validate().catch(() => false)
  if (!ok) return
  const detailList = (f.detailList || []).filter((r) => (Number(r.quantity) || 0) > 0 || r.productCode || r.productName)
  if (!detailList.length) {
    ElMessage.warning('请至少填写一条退货明细')
    return
  }
  const payload = { ...f, detailList: detailList.map((x) => ({ ...x })) }
  delete payload.returnQtySummary
  try {
    if (f.id) await updateSalesReturn(payload)
    else await addSalesReturn(payload)
    ElMessage.success('保存成功')
    vis.value = false
    load()
  } catch (e) { console.error(e) }
}

const remove = (row) => {
  if (!row?.id) return
  ElMessageBox.confirm('确认删除？').then(async () => {
    await delSalesReturn(row.id)
    ElMessage.success('已删除')
    load()
  }).catch(() => {})
}

const exp = () => { buildQ(); download('/wms/salesReturn/export', { ...queryParams }, `退货_${Date.now()}.xlsx`) }

loadOpts()
load()
</script>

<style scoped>
.mb6 { margin-bottom: 6px; }
.mb8 { margin-bottom: 8px; }
.trace { color: var(--el-text-color-regular); font-size: 13px; }
</style>
