<template>
  <div class="container">
    <!-- 搜索区域 -->
    <div class="search-box">
      <el-form :inline="true" :model="searchForm" ref="outBoundFormRef">
        <el-form-item label="调拨单号" prop="transferOrderNo">
          <el-select
            v-model="searchForm.transferOrderNo"
            placeholder="请选择调拨单号"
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
        <el-form-item label="调拨时间" prop="dateRange">
          <el-date-picker
            v-model="dateRange"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="form-input"
          />
        </el-form-item>
        <!-- <el-form-item label="出库类型" prop="outboundType">
          <el-select v-model="searchForm.outboundType" placeholder="请选择">
            <el-option v-for="dict in dict.type.sys_outbound_type" :key="dict.value" :label="dict.label"
              :value="dict.value"></el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getList"
            >搜索</el-button
          >
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 列表相关 -->
    <div class="box-table">
      <el-row :gutter="10">
        <el-col :span="1.5">
          <el-button type="primary" :icon="Plus" @click="handleDialog('add')"
            >新增</el-button
          >
        </el-col>
        <!-- <el-col :span="1.5">
          <el-button type="warning" plain :icon="Download" @click="handleExport"
            >导出</el-button
          >
        </el-col> -->
      </el-row>

      <el-table
        :data="tableData"
        style="width: 100%; margin-top: 16px"
        height="550px"
        v-loading="loading"
        :header-cell-style="{ backgroundColor: 'var(--el-fill-color-light)' }"
      >
        <el-table-column label="序号" align="center" type="index" width="50" />
        <el-table-column
          label="调拨单号"
          align="center"
          prop="transferOrderNo"
          min-width="120"
        />
        <el-table-column label="源仓库" align="center" prop="sourceWarehouseName" />
        <el-table-column label="源库位" align="center" prop="sourceLocationName" />
        <el-table-column label="目标仓库" align="center" prop="targetWarehouseName" />
        <el-table-column label="目标库位" align="center" prop="targetLocationName" />
        <el-table-column
          label="调拨数量"
          align="center"
          prop="transferQuantity"
        />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <span>{{
              dict.type.sys_trans_status.find(
                (item) => item.value == scope.row.status,
              )?.label || scope.row.status
            }}</span>
          </template>
        </el-table-column>
        <el-table-column label="申请人" align="center" prop="applicant" />
        <!-- <el-table-column label="出库类型" align="center" prop="inventoryType">
          <template #default="scope">
            {{ getOutboundTypeLabel(scope.row.outboundType) }}
          </template>
        </el-table-column> -->
        <!-- <el-table-column label="批次号" align="center" prop="createBy" /> -->
        <!-- <el-table-column label="仓库" align="center" prop="warehouseName" />
        <el-table-column label="库位" align="center" prop="locationName" /> -->
        <!-- <el-table-column label="出库类型" align="center" prop="outboundType">
          <template #default="scope">
            <span>{{
              dict.type.sys_outbound_type.find(
                (item) => item.value == scope.row.outboundType,
              )?.label || scope.row.outboundType
            }}</span>
          </template>
        </el-table-column> -->
        <el-table-column label="申请时间" align="center" prop="applyTime" />
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              link
              @click="handleDetail(scope.row)"
              >查看</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-model:page="searchForm.pageNum"
        v-model:limit="searchForm.pageSize"
        :total="total"
        @pagination="getList"
      />
    </div>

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

    <!-- (新增/修改/查看)弹窗 -->
    <add-edit ref="rawDialogRef" @refresh="getList" />

    <!-- 导入对话框（暂时注释，保留以备后用） -->
    <!-- <el-dialog :title="upload.title" v-model="upload.open" width="400px" append-to-body>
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
    </el-dialog> -->
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, getCurrentInstance } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
// import { Search, Refresh, Plus, Upload } from '@element-plus/icons-vue'
import {
  Search,
  Refresh,
  Plus,
  Download,
  UploadFilled,
} from "@element-plus/icons-vue";
import { getToken } from "@/utils/auth";
import addEdit from "./components/addEdit.vue";
import Detail from "./components/detail.vue";
import {
  getBusOutboundList,
  delBusOutbound,
  exportBusOutbound,
} from "@/api/statistics/busInventory.js";
import {
  listBusOutboundMain,
  addBusOutboundMain,
} from "@/api/statistics/BusOutboundMain.js";
import { listWmsTransferOrder } from "@/api/statistics/wmsTransferOrder.js";
// 字典数据
const { proxy } = getCurrentInstance();
const { sys_outbound_type, sys_trans_status } = proxy.useDict(
  "sys_outbound_type",
  "sys_trans_status",
);

const dict = reactive({
  type: {
    sys_outbound_type: sys_outbound_type,
    sys_trans_status: sys_trans_status,
  },
});

// 响应式数据
const loading = ref(false);
const dateRange = ref([]);
const tableData = ref([]);
const total = ref(0);
const outBoundFormRef = ref(null);
const rawDialogRef = ref(null);
const uploadRef = ref(null);
const detailDialogVisible = ref(false);
const currentDetailData = ref(null);
const detailRef = ref(null);

// 搜索表单
const searchForm = reactive({
  beginApplyTime: "",
  endApplyTime: "",
  inventoryType: "",
  pageSize: 10,
  pageNum: 1,
});
const orderList = ref([]);

// 导入参数（暂时保留以备后用）
const upload = reactive({
  open: false,
  title: "",
  isUploading: false,
  updateSupport: 0,
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/system/user/importData",
});

// 获取出库类型标签
const getOutboundTypeLabel = (value) => {
  const item = dict.type.sys_outbound_type.find((item) => item.value == value);
  return item ? item.label : value;
};

// 重置搜索
const handleReset = () => {
  dateRange.value = [];
  searchForm.beginApplyTime = "";
  searchForm.endApplyTime = "";
  searchForm.inventoryType = "";
  searchForm.pageNum = 1;

  // 重置表单
  if (outBoundFormRef.value) {
    outBoundFormRef.value.resetFields();
  }

  getList();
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
  currentDetailData.value = null;
};

// 获取列表数据
const getList = async () => {
  loading.value = true;

  // 设置日期范围
  if (dateRange.value && dateRange.value.length === 2) {
    searchForm.beginApplyTime = dateRange.value[0];
    searchForm.endApplyTime = dateRange.value[1];
  } else {
    searchForm.beginApplyTime = "";
    searchForm.endApplyTime = "";
  }

  try {
    const res = await listWmsTransferOrder(searchForm);
    if (res.code === 200) {
      tableData.value = res.rows || [];
      orderList.value = res.rows.map((item) => ({
        label: item.transferOrderNo,
        value: item.transferOrderNo,
      }));
      total.value = res.total || 0;
    } else {
      tableData.value = [];
      orderList.value = [];
      total.value = 0;
      ElMessage.error(res.msg || "获取列表失败");
    }
  } catch (error) {
    ElMessage.error("获取列表失败");
  } finally {
    loading.value = false;
  }
};

// 打开弹窗
const handleDialog = (type, row = null) => {
  if (rawDialogRef.value) {
    rawDialogRef.value.openDialog(type, row);
  }
};

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm("确定要删除该出库单吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        const res = await delBusOutbound(row.id);
        if (res.code === 200) {
          ElMessage.success("删除成功");
          getList();
        } else {
          ElMessage.error(res.msg || "删除失败");
        }
      } catch (error) {
        ElMessage.error("删除失败");
      }
    })
    .catch(() => {
      ElMessage.info("已取消删除");
    });
};

// 导入功能（暂时保留以备后用）
const handleImport = () => {
  upload.title = "出库导入";
  upload.open = true;
};

// 下载模板（暂时保留以备后用）
const importTemplate = () => {
  download(
    "system/user/importTemplate",
    {},
    `user_template_${new Date().getTime()}.xlsx`,
  );
};

// 文件上传中处理（暂时保留以备后用）
const handleFileUploadProgress = () => {
  upload.isUploading = true;
};

// 文件上传成功处理（暂时保留以备后用）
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

// 提交上传文件（暂时保留以备后用）
const submitFileForm = () => {
  if (uploadRef.value) {
    uploadRef.value.submit();
  }
};

const handleExport = async () => {
  const params = {
    ...searchForm,
    beginApplyTime: inboundDate.value[0],
    endApplyTime: inboundDate.value[1],
  };
  try {
    const res = await exportBusOutbound(params);
    downloadFile(res);
  } catch (e) {
    console.error(e);
    ElMessage.error("导出失败");
  }
};

const downloadFile = (axiosRes) => {
  const blob = axiosRes.data || axiosRes;
  const fileName = `出库明细_${new Date().getTime()}.xlsx`;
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

// 通用下载方法
const download = (url, params, filename) => {
  // 这里需要根据实际项目的下载方法实现
  console.log("download", url, params, filename);
  ElMessage.info("导出功能开发中");
};

// 设置字典数据（由父组件调用）
const setDictData = (dicts) => {
  if (dicts?.sys_outbound_type) {
    materialTypeOptions.value = dicts.sys_outbound_type;
  }
};

// 初始化
onMounted(() => {
  getList();
});

// 暴露方法给父组件
defineExpose({
  setDictData,
});
</script>

<style lang="scss" scoped>
@use "@/styles/warehouse.scss";
</style>
