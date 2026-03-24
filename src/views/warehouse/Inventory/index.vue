<template>
  <div class="app-container">
    <el-card shadow="never" class="search-wrapper">
      <el-form
        :model="searchForm"
        ref="queryRef"
        :inline="true"
        v-show="showSearch"
      >
        <!-- <el-form-item label="盘点单号" prop="planNo">
          <el-input
            v-model="searchForm.planNo"
            placeholder="请输入盘点单号"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item> -->
        <el-form-item label="盘点单号" prop="planNo">
          <el-select
            v-model="searchForm.planNo"
            placeholder="请选择盘点单号"
            style="width: 200px"
            filterable
          >
            <!-- <el-option v-for="dict in dict.type.sys_inbound_type" :key="dict.value" :label="dict.label"
              :value="dict.value"></el-option> -->
            <el-option
              v-for="item in orderList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="批次号" prop="batchNo">
          <el-input
            v-model="searchForm.batchNo"
            placeholder="请输入批次号"
            clearable
            style="width: 200px"
            @keyup.enter="getList"
          />
        </el-form-item> -->
        <!-- <el-form-item label="入库类型" prop="inboundType">
          <el-select v-model="searchForm.inboundType" placeholder="请选择入库类型" clearable style="width: 200px">
            <el-option label="采购入库" :value="1" />
            <el-option label="生产入库" :value="2" />
            <el-option label="调拨入库" :value="3" />
            <el-option label="退货入库" :value="4" />
          </el-select>
        </el-form-item> -->
        <!-- <el-form-item label="盘点时间" style="width: 308px"> -->
        <el-form-item label="盘点时间">
          <el-date-picker
            v-model="dateRange"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="form-input"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="getList"
            >搜索</el-button
          >
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-wrapper">
      <el-row :gutter="10" class="mb8">
        <el-col :span="1.5">
          <el-button type="primary" icon="Plus" @click="handleDialog('add')"
            >新增</el-button
          >
        </el-col>
        <!-- <el-col :span="1.5">
          <el-button plain icon="Upload" @click="handleImport"></el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button plain icon="Download" @click="handleExport"></el-button>
        </el-col> -->
        <!-- <el-col :span="1.5">
          <el-button plain icon="Refresh" @click="handleConvert">转为入库单</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button plain icon="Printer" @click="handlePrint">打印</el-button>
        </el-col> -->
      </el-row>

      <el-table
        v-loading="loading"
        :data="mainList"
        @selection-change="handleSelectionChange"
        :header-cell-style="{ backgroundColor: 'var(--el-fill-color-light)', color: 'var(--el-text-color-primary)' }"
      >
        <!-- <el-table-column type="selection" width="55" align="center" /> -->
        <el-table-column label="序号" type="index" width="50" align="center" />
        <el-table-column
          label="盘点计划编号"
          align="center"
          prop="planNo"
          min-width="180"
          :show-overflow-tooltip="true"
        />
        <el-table-column
          label="盘点计划名称"
          align="center"
          prop="planName"
          min-width="180"
          :show-overflow-tooltip="true"
        />
        <!-- <el-table-column label="批次号" align="center" prop="planNo" min-width="180" :show-overflow-tooltip="true"/> -->
        <!-- <el-table-column label="物料编码" align="center" prop="planNo" min-width="180" :show-overflow-tooltip="true"/> -->
        <!-- <el-table-column label="物料名称" align="center" prop="planNo" min-width="180" :show-overflow-tooltip="true"/> -->
        <!-- <el-table-column label="仓库" align="center" prop="planNo" min-width="180" :show-overflow-tooltip="true"/> -->
        <!-- <el-table-column label="库位" align="center" prop="planNo" min-width="180" :show-overflow-tooltip="true"/> -->
        <!-- <el-table-column label="入库类型" align="center" prop="inboundType" min-width="120">
          <template #default="scope">
            <span v-if="scope.row.inboundType === '1'" effect="plain">采购入库</span>
            <span v-else-if="scope.row.inboundType === '2'" effect="plain">生产入库</span>
            <span v-else-if="scope.row.inboundType === '3'" effect="plain">调拨入库</span>
            <span v-else-if="scope.row.inboundType === '4'" effect="plain">退货入库</span>
          </template>
        </el-table-column> -->
        <!-- <el-table-column label="到货总数量" align="center" prop="totalQty" min-width="100"/> -->
        <el-table-column
          label="负责人"
          align="center"
          prop="responsibleUserName"
        />
        <el-table-column
          label="盘点时间"
          align="center"
          prop="planTime"
          min-width="180"
        />
        <!-- <template #default="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
          </template> -->
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <span>{{
              dist.type.sys_inventory_status.find(
                (item) => String(item.value) === String(scope.row.status),
              )?.label || "--"
            }}</span>
            <!-- <span v-show="scope.row.status === 0" style="color: #409eff"
              >待盘点</span
            >
            <span v-show="scope.row.status === 1" style="color: #e6a23c"
              >盘点中</span
            >
            <span v-show="scope.row.status === 2" style="color: #e6a23c"
              >已完成</span
            >
            <span v-show="scope.row.status === 3" style="color: #e6a23c"
              >已作废</span
            > -->
          </template>
        </el-table-column>
        <!-- <el-table-column label="质检状态" align="center" prop="status" min-width="120">
          <template #default="scope">
             <span v-if="scope.row.warehousingStatus === 0" style="color: #009266" >质检通过</span>
             <span v-else style="color: #d30000">部分不合格</span>
          </template>
        </el-table-column> -->
        <!-- <el-table-column label="备注" align="center" prop="remark" /> -->
        <el-table-column
          label="操作"
          align="center"
          class-name="small-padding"
          fixed="right"
          width="180"
        >
          <template #default="scope">
            <!-- <el-button link type="primary" @click="handleDetail(scope.row)">编辑</el-button> -->
            <el-button link type="primary" @click="handleDetail(scope.row)"
              >查看</el-button
            >
            <!-- <el-button link type="primary" @click="handleDetail(scope.row)">删除</el-button> -->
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
    <Qrcode ref="qrcodeRef" />
    <!-- 导入对话框 -->
    <el-dialog
      :title="upload.title"
      v-model="upload.open"
      width="400px"
      append-to-body
    >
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
              <el-checkbox
                v-model="upload.updateSupport"
              />是否更新已经存在的数据
            </div>
            <span>仅允许导入 xls、xlsx 格式文件。</span>
            <el-link
              type="primary"
              :underline="false"
              style="font-size: 12px; vertical-align: baseline"
              @click="importTemplate"
            >
              下载模板
            </el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm" size="small"
            >确 定</el-button
          >
          <el-button @click="upload.open = false" size="small">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看批次号 -->
    <el-dialog title="查看批次号" v-model="batchDialogVisible" width="450px">
      <div class="batch-info">批次号：{{ batchNumber }}</div>
    </el-dialog>

    <el-drawer
      title="查看详情"
      v-model="detailDialogVisible"
      size="80%"
      direction="rtl"
      :before-close="handleCloseDetail"
    >
      <Detail
        v-if="detailDialogVisible"
        ref="detailRef"
        :detail-data="currentDetailData"
        @close="handleCloseDetail"
      />
    </el-drawer>

    <el-drawer
      title="质检结果"
      v-model="qualityDialogVisible"
      size="70%"
      direction="rtl"
      :before-close="handleCloseDetail"
    >
      <Quality
        ref="qualityRef"
        :detail-data="currentDetailData"
        @close="handleCloseDetail"
      />
    </el-drawer>
  </div>
</template>

<script setup>
import Qrcode from "@/views/warehouse/beforeWarehousing/components/qrcode.vue";
import Quality from "@/views/warehouse/beforeWarehousing/components/quality .vue";
import Detail from "@/views/warehouse/Inventory/components/detail.vue";
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { listWmsStocktakePlan } from "@/api/statistics/wmsStocktakePlan.js";
import {
  Plus,
  Upload,
  Download,
  Refresh,
  Printer,
  Search,
  View,
  Cpu,
  Checked,
  Document,
} from "@element-plus/icons-vue";
import { getToken } from "@/utils/auth";
import addEdit from "./components/addEdit.vue";
import {
  listWmsWaitInbound,
  addWmsWaitInbound,
  updateWmsWaitInbound,
  delWmsWaitInbound,
} from "@/api/statistics/WmsWaitInbound";
import { parseTime } from "@/utils/ruoyi";
import { download } from "@/utils/request";
import { useRouter } from "vue-router"; // 1. 在顶部导入

const router = useRouter();
const { proxy } = getCurrentInstance();
const { sys_inventory_status } = proxy.useDict("sys_inventory_status");
const dist = reactive({
  type: {
    sys_inventory_status: sys_inventory_status,
  },
});

const detailDialogVisible = ref(false);
const qualityDialogVisible = ref(false);
const currentDetailData = ref(null);
const detailRef = ref(null);
const orderList = ref([]);

// 响应式数据
const batchNumber = ref("");
const batchDialogVisible = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const mainList = ref([]);
const dateRange = ref([]);
const rawDialogRef = ref(null);
const mainTableRef = ref(null);
const qrcodeRef = ref(null);
const uploadRef = ref(null);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);

// 搜索表单
const searchForm = reactive({
  planNo: "",
  batchNo: "",
  pageSize: 10,
  pageNum: 1,
});

// 导入参数
const upload = reactive({
  open: false,
  title: "",
  isUploading: false,
  updateSupport: 0,
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/system/user/importData",
});

// 打开弹窗
const handleDialog = (type, row = null) => {
  if (rawDialogRef.value) {
    rawDialogRef.value.openDialog(type, row);
  }
};

// 行点击事件（展开/折叠）
const handleRowClick = (row) => {
  if (mainTableRef.value) {
    mainTableRef.value.toggleRowExpansion(row);
  }
};

// 转为入库单
const handleConvert = () => {
  ElMessageBox.confirm(
    "是否确认把待入库单转为入库单，转入后不得恢复待入库单？",
    "提示",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(() => {
      ElMessage.info("暂未开发");
    })
    .catch(() => {
      ElMessage.info("已取消");
    });
};

// 打印
const handlePrint = () => {
  ElMessage.info("功能开发中");
};

// 批量打印
const handleBatchPrint = () => {
  ElMessage.info("功能开发中");
};

// 获取列表数据
const getList = async () => {
  loading.value = true;
  try {
    const params = {
      ...searchForm,
      beginPlanTime: dateRange.value?.[0] || "",
      endPlanTime: dateRange.value?.[1] || "",
    };

    const res = await listWmsStocktakePlan(params);
    // const res = { code: 200, total: 123, rows: [] }
    console.log("111res :>> ", res);
    if (res.code === 200) {
      // 模拟数据转换（实际开发中替换为真实数据）
      total.value = res.total || 0;
      mainList.value = res.rows || [];
      orderList.value = res.rows.map((item) => ({
        label: item.planNo,
        value: item.planNo,
      }));
    }
  } catch (error) {
    ElMessage.error("获取列表失败");
  } finally {
    setTimeout(() => {
      loading.value = false;
    }, 200);
  }
};

// 搜索
const handleQuery = () => {
  searchForm.pageNum = 1;
  getList();
};

// 重置
const resetQuery = () => {
  dateRange.value = [];

  searchForm.batchNo = "";
  searchForm.planNo = "";
  searchForm.pageNum = 1;
  searchForm.pageSize = 10;
  getList();
};

// 多选框选中数据
const handleSelectionChange = (selection) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

// 标签颜色
const getInventoryTypeTag = (type) => {
  switch (type) {
    case 0:
      return "success";
    case 1:
      return "warning";
    case 2:
      return "info";
    default:
      return "";
  }
};

// 生成批次号
const handleGenerateBatch = (row) => {
  ElMessage.success("生成批次号成功");
};

// 去质检
const handleQC = (row) => {
  router.push({
    path: "/Quality/Inspection",
    // query: { id: row.id }
  });
};

// 打印二维码
const handlePrintQR = (row) => {
  //console.log('qrcodeRef :>> ', row);
  if (qrcodeRef.value) {
    qrcodeRef.value.openCode(row);
  }
};

// 查看批次号
const handleViewBatch = (row) => {
  batchNumber.value = row.batchNumber || "1233"; // 从行数据获取批次号
  batchDialogVisible.value = true;
};

// 质检结果
const handleQCResult = (row) => {
  console.log("打开详情，行数据:", row);
  currentDetailData.value = row;
  qualityDialogVisible.value = true;
};

// 查看详情
const handleDetail = (row) => {
  console.log("打开详情，行数据:", row);
  currentDetailData.value = row;
  detailDialogVisible.value = true;
};

// 关闭详情抽屉
const handleCloseDetail = () => {
  detailDialogVisible.value = false;
  qualityDialogVisible.value = false;
  currentDetailData.value = null;
};

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm("确定要删除该入库单吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        const res = await delBusInboundMain(row.id);
        if (res.code === 200) {
          ElMessage.success("删除成功");
          getList();
        }
      } catch (error) {
        ElMessage.error("删除失败");
      }
    })
    .catch(() => {
      ElMessage.info("已取消删除");
    });
};

// 导入
const handleImport = () => {
  ElMessage.info("功能开发中");
  // upload.title = '入库导入'
  // upload.open = true
};

// 下载模板
const importTemplate = () => {
  ElMessage.info("功能开发中");
  // download('system/user/importTemplate', {}, `user_template_${new Date().getTime()}.xlsx`)
};

// 文件上传中处理
const handleFileUploadProgress = () => {
  upload.isUploading = true;
};

// 文件上传成功处理
const handleFileSuccess = (response) => {
  upload.open = false;
  upload.isUploading = false;
  if (uploadRef.value) {
    uploadRef.value.clearFiles();
  }
  ElMessageBox.alert(
    `<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>${response.msg}</div>`,
    "导入结果",
    { dangerouslyUseHTMLString: true },
  );
  getList();
};

// 提交上传文件
const submitFileForm = () => {
  if (uploadRef.value) {
    uploadRef.value.submit();
  }
};

// 导出
const handleExport = async () => {
  ElMessage.info("功能开发中");
  // try {
  //    const params = {
  //     ...searchForm,
  //     beginInboundDate: dateRange.value?.[0] || '',
  //     endInboundDate: dateRange.value?.[1] || ''
  //   }
  //   const res = await getBusInboundMainExport(params)
  //   downloadFile(res)
  // } catch (e) {
  //   console.error(e)
  //   ElMessage.error('导出失败')
  // }
};

// 下载文件
const downloadFile = (axiosRes) => {
  const blob = axiosRes.data || axiosRes;
  const fileName = `入库明细_${new Date().getTime()}.xlsx`;

  if (window.navigator && window.navigator.msSaveOrOpenBlob) {
    window.navigator.msSaveOrOpenBlob(blob, fileName);
  } else {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.style.display = "none";
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
  ElMessage.success("导出成功");
};

// 初始化
onMounted(() => {
  getList();
});
</script>

<style lang="scss" scoped>
.app-container {
  padding: 20px;
  background-color: var(--el-bg-color-page);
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
.batch-info {
  margin: 50px auto; /*水平居中*/
  text-align: center;
  font-size: 20px;
}
</style>
