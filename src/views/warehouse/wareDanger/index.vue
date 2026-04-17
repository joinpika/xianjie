<template>
  <div class="container">
    <!-- 搜索区域 -->
    <div class="form-head mb-10">
      <el-form :model="searchForm" :label-width="labelWidth" :inline="true">
        <el-form-item label="预警时间">
          <el-date-picker
            v-model="dateRange"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 200px"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="预警状态" prop="status">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择预警状态"
            style="width: 200px"
          >
            <el-option
              v-for="dist in dist.type.sys_danger_type"
              :key="dist.value"
              :label="dist.label"
              :value="dist.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="物料编码" prop="materialCode">
          <el-input
            v-model="searchForm.materialCode"
            placeholder="请输入物料编码"
            clearable
            style="width: 200px"
            @keyup.enter="getList"
          />
        </el-form-item>
        <!-- <el-form-item label="物料编码" prop="materialCode">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择物料编码"
            style="width: 200px"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item> -->
        <!-- <el-form-item label="批次号" prop="batchNo">
          <el-input v-model="searchForm.batchNo" placeholder="请输入批次号" clearable style="width: 200px"
            @keyup.enter="getList" />
        </el-form-item> -->

        <el-form-item label=" ">
          <el-button type="primary" :icon="Search" @click="getList"
            >查询</el-button
          >
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 日志信息表格 -->
    <div class="form-table">
      <el-table
        :data="tableData"
        style="width: 100%"
        :header-cell-style="{ backgroundColor: 'var(--app-fill-light)' }"
      >
        <el-table-column type="index" align="center" label="序号" width="50" />

        <!-- <el-table-column prop="billType" label="操作类型" align="center">
          <template #default="scope">
            <span>{{
              dist.type.operation_type.find(
                (item) => String(item.value) === String(scope.row.billType),
              )?.label || "--"
            }}</span>
          </template>
        </el-table-column> -->
        <!-- <el-table-column
          prop="billNo"
          label="操作单号"
          align="center"
          min-width="130px"
        /> -->
        <el-table-column
          prop="materialCode"
          label="物料编号"
          align="center"
          min-width="125px"
        />
        <el-table-column
          prop="materialName"
          label="物料名称"
          align="center"
          min-width="120px"
        />

        <!-- <el-table-column prop="specModel" label="规格" align="center" /> -->
        <el-table-column prop="warehouseName" label="仓库" align="center" />
        <!-- <el-table-column prop="warehouseCode" label="仓库编号" align="center" min-width="145px"/> -->
        <el-table-column prop="locationName" label="库位" align="center" />
        <el-table-column prop="warningType" label="预警类型" align="center" min-width="110px">
          <!-- <template #default="scope">
            <span>{{
              dist.type.sys_danger_type.find(
                (item) => String(item.value) === String(scope.row.warningType),
              )?.label || "--"
            }}</span>
          </template> -->
        </el-table-column>
        <!-- <el-table-column prop="locationCode" label="库位编号" align="center" min-width="130px"/> -->
        <el-table-column prop="currentStock" label="当前库存" align="center" />
        <el-table-column
          prop="warningThreshold"
          label="预警阈值"
          align="center"
          :show-overflow-tooltip="true"
        />
        <el-table-column prop="warningTime" label="预警时间" align="center" min-width="150px"/>
        <el-table-column prop="status" label="状态" align="center" min-width="80px">
          <!-- <template #default="scope">
            <span>{{
              dist.type.sys_status.find(
                (item) => String(item.value) === String(scope.row.status),
              )?.label || "--"
            }}</span>
          </template> -->
        </el-table-column>
      </el-table>
      <pagination
        :total="total"
        v-model:page="searchForm.pageNum"
        v-model:limit="searchForm.pageSize"
        @pagination="getList"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Search, Refresh } from "@element-plus/icons-vue";
import { listBusFileLog } from "@/file/busFileLog.js";
import { listBusFileLevel } from "@/file/BusFileLevel.js";
import { listWmsInventoryFlow } from "@/api/statistics/WmsInventoryFlow.js";
import { listBusWarehouseLocation } from "@/api/statistics/BusWarehouseLocation";
import { listBusWarehouseTreeFa } from "@/api/statistics/BusWarehouse";
import { listWmsStockWarning } from "@/api/statistics/wmsStockWarning";

const { proxy } = getCurrentInstance();
const { operation_type, sys_status, sys_danger_type } = proxy.useDict(
  "operation_type",
  "sys_status",
  "sys_danger_type",
);
const dist = reactive({
  type: {
    operation_type: operation_type,
    sys_status: sys_status,
    sys_danger_type: sys_danger_type,
  },
});

console.log("dist", dist.type);
// 响应式数据
const tableData = ref([]);
const labelWidth = ref("120px");
const total = ref(0);
const secretOptions = ref([]);
const dateRange = ref([]);
const locationOptions = ref([]);
const warehouseOptions = ref([]);
const statusOptions = [
  { value: 1, label: "预警" },
  { value: 2, label: "已处理" },
];
// 搜索表单
const searchForm = reactive({
  materialCode: "",
  status: "",
  pageSize: 10,
  pageNum: 1,
});
const operationOptions = [
  { value: 1, label: "全部" },
  { value: 2, label: "入库" },
  { value: 3, label: "出库" },
  { value: 4, label: "移库" },
  { value: 5, label: "盘库" },
];
const wareOptions = ref([
  { value: 1, label: "全部" },
  { value: 2, label: "入库" },
  { value: 3, label: "出库" },
  { value: 4, label: "移库" },
  { value: 5, label: "盘库" },
]);
// 获取保密程度列表
const getSecretLevel = async () => {
  try {
    const res = await listBusFileLevel();
    if (res.code === 200) {
      secretOptions.value = res.rows;
    }
  } catch (error) {
    ElMessage.error("获取保密程度失败");
  }
};

// 获取仓库列表（树形结构）
const getWarehouseTree = async () => {
  try {
    const response = await listBusWarehouseTreeFa();
    if (response.code === 200) {
      warehouseOptions.value = handleTree(response.data, "id");
      console.log("object :>> ", warehouseOptions.value);
    }
  } catch (error) {
    ElMessage.error("获取仓库列表失败");
  }
};

// 处理树形结构，支持原始扁平结构及自动移除空节点
const handleTree = (
  data,
  idField = "id",
  parentIdField = "parentId",
  childrenField = "children",
) => {
  if (!Array.isArray(data)) return [];

  const isAlreadyTree = data.some(
    (item) => item[childrenField] && item[childrenField].length > 0,
  );
  const cleanEmptyChildren = (list) => {
    return list.map((item) => {
      const newItem = { ...item };
      if (newItem[childrenField] && newItem[childrenField].length === 0) {
        delete newItem[childrenField];
      } else if (newItem[childrenField] && newItem[childrenField].length > 0) {
        newItem[childrenField] = cleanEmptyChildren(newItem[childrenField]);
      }
      return newItem;
    });
  };

  if (isAlreadyTree) {
    return cleanEmptyChildren(data);
  }

  const tree = [];
  const map = {};

  data.forEach((item) => {
    map[item[idField]] = { ...item };
    if (
      map[item[idField]][childrenField] &&
      map[item[idField]][childrenField].length === 0
    ) {
      delete map[item[idField]][childrenField];
    }
  });

  data.forEach((item) => {
    const parent = map[item[parentIdField]];
    if (parent) {
      if (!parent[childrenField]) parent[childrenField] = [];
      parent[childrenField].push(map[item[idField]]);
    } else {
      tree.push(map[item[idField]]);
    }
  });

  return tree;
};

const handleWarehouseSelect = (data) => {
  console.log("仓库id :>> ", data);
  // row.warehouseId = selectedNode.id
  getLocationByProduct(data.id);
};
// 根据仓库获取库位列表
const getLocationByProduct = async (id) => {
  if (!id) return;
  try {
    const res = await listBusWarehouseLocation({ warehouseId: id });
    console.log("res", res);
    if (res.code === 200) {
      locationOptions.value = res.rows || [];
    }
  } catch (error) {
    ElMessage.error("获取库位列表失败");
  }
};
// 获取列表数据
const getList = async () => {
  try {
    const param = {
      ...searchForm,
      beginWarningTime: dateRange.value[0],
      endWarningTime: dateRange.value[1],
    };
    console.log("param", param);
    const res = await listWmsStockWarning(param);
    console.log("res", res);
    if (res.code === 200) {
      tableData.value = res.rows;
      total.value = res.total;
    }
  } catch (error) {
    ElMessage.error("获取日志列表失败");
  }
};

// 重置搜索条件
const handleReset = () => {
  searchForm.materialCode = "";
  searchForm.status = "";
  searchForm.pageNum = 1;
  dateRange.value = [];
  getList();
};

// 分页大小改变
const handleSizeChange = (val) => {
  searchForm.pageSize = val;
  getList();
};

// 当前页改变
const handleCurrentChange = (val) => {
  searchForm.pageNum = val;
  getList();
};

// 初始化
onMounted(() => {
  getList();
  getWarehouseTree();
  // getSecretLevel()
});
</script>

<style scoped>
.form-right {
  margin-right: 50px;
}

.header-after {
  display: flex;
  align-items: center;
  background-color: #e6f7ff;
  width: 100%;
  border-radius: 4px;
  border: 1px solid #bae7ff;
}

.after-header {
  font-size: 14px;
  margin-right: 50px;
}

.header {
  display: flex;
  justify-content: space-between;
  width: 100%;
  margin-bottom: 10px;
  padding-right: 100px;
}

.text-header {
  font-size: 23px;
}

.btn-group {
  display: flex;
}

.form-input {
  width: 220px;
}

.product-info-container {
  padding: 20px;
  background-color: #fff;
}

.search-section {
  padding: 15px;
  border-radius: 4px;
}

.el-button {
  margin-right: 10px;
}
</style>
