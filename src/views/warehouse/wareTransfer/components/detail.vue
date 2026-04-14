<template>
  <!-- 入库明细表格 -->
  <div class="first-text">
    <el-table
      v-loading="loading"
      :data="mainList"
      :header-cell-style="{ backgroundColor: '#f5f7fa', color: '#606266' }"
    >
      <el-table-column label="序号" type="index" width="50" align="center" />
      <!-- <el-table-column label="仓库" align="center" prop="warehouseName" />
      <el-table-column label="库位" align="center" prop="locationName" />
      <el-table-column
        label="批次号"
        align="center"
        prop="batchNo"
        :show-overflow-tooltip="true"
      /> -->
      <el-table-column label="物料编码" align="center" prop="materialCode" />
      <el-table-column label="物料名称" align="center" prop="materialName" />
      <!-- <el-table-column label="物料分类" align="center" prop="inventoryType">
        <template #default="scope">
          <span>{{
            dict.type.material_type.find(
              (item) => item.value == scope.row.inventoryType,
            )?.label || scope.row.materialType
          }}</span>
        </template>
      </el-table-column> -->

      <el-table-column label="单位" align="center" prop="unit" />
      <el-table-column label="规格" align="center" prop="specification" />
      <el-table-column label="源仓库" align="center" prop="sourceWarehouseName" />
        <el-table-column label="源库位" align="center" prop="sourceLocationName" />
        <el-table-column label="目标仓库" align="center" prop="targetWarehouseName" />
        <el-table-column label="目标库位" align="center" prop="targetLocationName" />
      <el-table-column label="调拨数量" align="center" prop="transferQuantity" />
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
import { listWmsTransferOrderItem } from "@/api/statistics/wmsTransferOrderItem";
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
const { material_type } = proxy.useDict("material_type");

const dict = reactive({
  type: {
    material_type: material_type,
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

const mainList = ref([
  {
    orderNo: 1,
  },
]);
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
    if (!props.detailData.transferOrderNo) return;
    const id = props.detailData.transferOrderNo;
    showLoading.value = true;
    const res = await listWmsTransferOrderItem({ transferOrderNo: id });
    if (res.code === 200) {
      console.log("详情 :>> ", res.rows);
      // initProductList(res.rows || [], mode)
      mainList.value = res.rows || [];
    }
  } catch (error) {
    ElMessage.error("获取详情失败");
  } finally {
    showLoading.value = false;
  }
};

// 初始化
onMounted(() => {
  if (props.detailData.transferOrderNo) {
    getDetailList();
  }
});
</script>

<style scoped>
.first-text {
  margin: 5px 5px;
  background-color: var(--el-bg-color);
}
</style>
