<template>
  <!-- 入库明细表格 -->
  <div class="first-text">
    <el-form :model="main">
      <el-row :gutter="10">
        <el-col :span="6">
          <el-form-item label="拣货单号" prop="pickNo">
            {{ mainList.pickNo || '-' }}
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="关联订单号" prop="outboundNo">
            {{ mainList.outboundNo || '-' }}
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="所在仓库" prop="warehouseName">
            {{ mainList.warehouseName || '-' }}
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="拣货员" prop="pickerName">
            {{ mainList.pickerName || '-' }}
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="10">
        <el-col :span="6">
          <el-form-item label="创建时间" prop="createTime">
            {{ mainList.createTime || '-' }}
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="拣货时间" prop="startTime">
            {{ mainList.startTime || '-' }}
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="当前状态" prop="pickStatus">
            {{dict.type.sys_check_status.find(
              (item) => item.value == mainList.pickStatus,
            )?.label || mainList.pickStatus
            }}
          </el-form-item>
        </el-col>

      </el-row>
    </el-form>
    <div class="second-text">拣货物料明细</div>
    <el-table v-loading="loading" :data="tableData"
      :header-cell-style="{ backgroundColor: '#f5f7fa', color: '#606266' }">
      <el-table-column label="序号" type="index" width="50" align="center" />
      <!-- <el-table-column label="仓库" align="center" prop="warehouseName" />
      <el-table-column label="库位" align="center" prop="locationName" />
      <el-table-column
        label="批次号"
        align="center"
        prop="batchNo"
        :show-overflow-tooltip="true"
      /> -->
      <el-table-column label="物料编码" align="center" prop="itemCode" />
      <el-table-column label="物料名称" align="center" prop="itemName" />
      <!-- <el-table-column label="物料分类" align="center" prop="inventoryType">
        <template #default="scope">
          <span>{{
            dict.type.material_type.find(
              (item) => item.value == scope.row.inventoryType,
            )?.label || scope.row.materialType
          }}</span>
        </template>
</el-table-column> -->

      <el-table-column label="库位" align="center" prop="locationName" />
      <el-table-column label="规格" align="center" prop="spec" />
      <el-table-column label="应拣数量" align="center" prop="shouldPickQuantity" />
      <el-table-column label="已拣数量" align="center" prop="pickedQuantity" />
      <el-table-column label="拣货状态" align="center" prop="pickStatus">
        <template #default="scope">
          <span v-if="scope.row.pickStatus == 0">待拣货</span>
          <span v-if="scope.row.pickStatus == 1">拣货中</span>
          <span v-if="scope.row.pickStatus == 2">已拣货</span>
          <!-- <span>{{
            dict.type.sys_check_status.find(
              (item) => item.value == scope.row.pickStatus,
            )?.label || scope.row.pickStatus
          }}</span> -->
        </template>
      </el-table-column>
      <!-- <el-table-column label="待入库数量" width="120" align="center" prop="waitInboundQuantity" />
        <el-table-column label="已入库数量" width="120"  align="center" prop="inStockQuantity" />
        <el-table-column label="单位" align="center" prop="unit" />
        <el-table-column label="批次号" align="left" prop="batchNo" :show-overflow-tooltip="true" width="230"/> -->
      <!-- <el-table-column fixed="right" label="操作" align="center" class-name="small-padding fixed-width" width="100">
          <template #default="scope">
               <el-button link type="primary" @click="handlePrintQR(scope.row)">打印二维码</el-button>
          </template>
        </el-table-column> -->
    </el-table>

    <Qrcode ref="qrcodeRef" />
  </div>
</template>

<script setup>
import Qrcode from "@/views/warehouse/beforeWarehousing/components/qrcode.vue";
import { ref, reactive, onMounted, nextTick, defineExpose } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { listSelectByCategory } from "@/api/statistics/busFinishedProduct";
import { listBusWarehouseTreeFa } from "@/api/statistics/BusWarehouse";
import { listBusWarehouse } from "@/api/statistics/BusWarehouse";
import { addBusInboundMainadd } from "@/api/statistics/BusInboundMain";
import { listBusInboundDetail } from "@/api/statistics/BusInboundDetail";
import { listBusOutboundDetail } from "@/api/statistics/busOutboundDetail";
import { getFifoDetail } from "@/api/statistics/wmsPickOrderDetail";
import {
  getBusOutboundList,
  delBusOutbound,
  exportBusOutbound,
  getBusOutboundDetail,
} from "@/api/statistics/busInventory.js";
import {
  listWmsWaitInboundItem,
  addWmsWaitInboundItem,
  updateWmsWaitInboundItem,
  delWmsWaitInboundItem,
} from "@/api/statistics/WmsWaitInboundItem";

// Emits
const emit = defineEmits(["refresh", "close"]);

// Props - 接收父组件传递的数据
const props = defineProps({
  detailData: {
    type: Object,
    default: () => ({}),
  },
});
console.log("props.detailData :>> ", props.detailData);
// 字典数据
const { proxy } = getCurrentInstance();
const { sys_check_status } = proxy.useDict("sys_check_status");

const dict = reactive({
  type: {
    sys_check_status: sys_check_status,
  },
});
// console.log('detailData :>> ', props.detailData);
// 响应式数据
const loading = ref(false);
const showLoading = ref(false);
const showDialog = ref(false);
const title = ref("新增待入库");
const disabledFlag = ref(false);
const disabledTable = ref(false);
const formRef = ref(null);
const qrcodeRef = ref(null);

const mainList = ref({});
const tableData = ref([]);
// 表单数据
const formData = reactive({
  inventoryType: null,
  aaa: "",
  bbb: "",
  remark: "",
  inboundNo: "",
  id: null,
});

// 打印二维码
const handlePrintQR = (row) => {
  console.log("qrcodeRef :>> ", qrcodeRef.value);
  if (qrcodeRef.value) {
    qrcodeRef.value.openCode(row);
  }
};

const warehouseOptions = ref([]);
const productList = ref([]);

// 获取仓库列表（普通列表）
const getWarehouseList = async () => {
  try {
    const res = await listBusWarehouse();
    if (res.code === 200) {
      // 处理仓库数据
    }
    await getWarehouseTree();
  } catch (error) {
    ElMessage.error("获取详情失败");
  }
};

// 根据分类查询产品列表
const getSelectByCategory = async (row) => {
  // if (!formData.inventoryType) return

  try {
    // const res = await listSelectByCategory({ categoryId: formData.inventoryType })
    const res = await listSelectByCategory();
    if (res.code === 200 && row) {
      console.log("物料编码 :>> ", res.data);
      row.productCodeOptions = res.data || [];
    }
  } catch (error) {
    ElMessage.error("获取产品列表失败");
  }
};

// 根据产品编码查询详情
const getSelectByCode = async (row) => {
  if (!row.itemCode) {
    row.itemName = "";
    row.specification = "";
    row.unit = "";
    return;
  }

  try {
    const res = await listSelectByCategory({
      productCode: row.itemCode,
      categoryId: formData.inventoryType,
    });

    if (res.code === 200 && res.data && res.data.length > 0) {
      row.productNameOptions = res.data;
      row.itemName = res.data[0].productName;
      row.specification = res.data[0].specification;
      row.unit = res.data[0].unit;
    }
  } catch (error) {
    ElMessage.error("获取产品详情失败");
  }
};

// 初始化明细列表（用于编辑/查看回显）
const initProductList = (list, mode) => {
  if (!list || list.length === 0) {
    productList.value = [];
    return;
  }

  productList.value = list.map((item) => {
    const row = reactive({
      ...item,
      specification: item.spec,
      quantity: item.quantity || 0,
      productCodeOptions: [],
      productNameOptions: [],
    });

    // 异步加载联动数据
    getSelectByCategory(row);
    if (row.itemCode) {
      getSelectByCode(row);
    }

    return row;
  });
};

// 获取详情数据
const getDetailList = async () => {
  try {
    if (!props.detailData.pickNo) return;
    const pickNo = props.detailData.pickNo;
    console.log("3434", pickNo)
    showLoading.value = true;
    const res = await getFifoDetail(pickNo);
    if (res.code === 200) {
      console.log("详情 :>> ", res.data);
      // initProductList(res.rows || [], mode)
      mainList.value = res.data.pickMain;
      tableData.value = res.data.details || [];
    }
  } catch (error) {
    ElMessage.error("获取详情失败");
  } finally {
    showLoading.value = false;
  }
};

// 初始化
onMounted(() => {
  if (props.detailData.pickNo) {
    getDetailList();
  }
});
</script>

<style scoped>
.first-text {
  margin: 5px 5px;
  background-color: var(--el-bg-color);
}

.second-text {
  margin-bottom: 10px;
  font-weight: 500;
}
</style>
