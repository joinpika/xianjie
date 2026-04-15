<template>
  <div>
    <el-dialog
      :title="title"
      v-model="showDialog"
      width="1100px"
      @close="cancel"
      class="dialog-material"
      v-loading="showLoading"
    >
      <el-form
        ref="formRef"
        :model="formData"
        label-width="120px"
        :rules="formRules"
      >
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item label="盘点计划名称" prop="planName">
              <el-input
                v-model="formData.planName"
                placeholder="请输入盘点计划名称"
                style="width: 100%"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="盘点计划时间" prop="planTime">
              <el-date-picker
                v-model="formData.planTime"
                value-format="YYYY-MM-DD"
                type="date"
                placeholder="请选择盘点时间"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="负责人" prop="responsibleUserName">
              <el-input
                v-model="formData.responsibleUserName"
                placeholder="请输入负责人"
                style="width: 100%"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="topHeader">物料明细</div>
        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item label="仓库：" prop="warehouseId" label-width="110px">
              <el-tree-select
                v-model="formData.warehouseId"
                :data="warehouseOptions"
                :props="{
                  label: 'warehouseName',
                  value: 'id',
                  children: 'children',
                }"
                placeholder="请选择仓库"
                :disabled="mode || disabledFlag"
                style="width: 100%"
                @change="handleWarehouseSelect"
                :filterable="true"
                :default-expand-all="true"
                node-key="id"
                value-key="id"
                :check-strictly="true"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="库位：" prop="locationId" label-width="110px">
              <el-select
                v-model="formData.locationId"
                placeholder="请选择库位"
                style="width: 100%"
                :disabled="disabledFlag"
                :filterable="true"
                @change="getMaterialList"
              >
                <el-option
                  v-for="item in locationOptions"
                  :key="item.id"
                  :label="item.locationName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="物料名称" prop="itemName" label-width="110px">
              <el-select
                v-model="formData.itemName"
                placeholder="请选择物料名称"
                filterable
                clearable
                style="width: 100%"
                :disabled="disabledFlag"
                @change="handleInboundTypeChange"
              >
                <el-option
                  v-for="(item, index) in productNameOptions"
                  :key="index"
                  :label="item.itemName"
                  :value="item.itemName"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="">
              <el-button type="primary" @click="handleQuery">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12"> -->
          <!-- <el-form-item label="物料分类" prop="materialType">
              <el-select 
                v-model="formData.materialType" 
                placeholder="请选择物料分类" 
                style="width: 100%"
                :disabled="disabledFlag"
                @change="handleCategoryChange"
              >
                <el-option v-for="item in dict.type.material_type" 
                :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item> -->
          <!-- <el-form-item label="入库单据" prop="waitInboundNo"> -->
          <!-- <el-input v-model="formData.waitInboundNo" placeholder="请输入入库单据" style="width: 100%" :disabled="disabledFlag" /> -->
          <!-- <el-input v-model="formData.waitInboundNo" placeholder="请输入入库单据" style="width: 100%" disabled/> -->
          <!-- <el-select 
                v-model="formData.waitInboundNo" 
                placeholder="请选择入库单据" 
                style="width: 100%"
                :disabled="disabledFlag"
                @click="handleInboundTypeClick($event)"
              >
                <el-option 
                  v-for="item in inboundTypeOptions" 
                  :key="item.value" 
                  :label="item.label" 
                  :value="item.value"
                />
              </el-select> -->
          <!-- </el-form-item> -->
          <!-- </el-col> -->
        </el-row>

        <!-- <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input 
                v-model="formData.remark" 
                type="textarea" 
                :rows="2" 
                placeholder="请输入备注" 
                :disabled="disabledFlag"
              />
            </el-form-item>
          </el-col>
        </el-row> -->

        <!-- 入库明细表格 -->
        <div class="first-text">
          <el-table
            :data="productList"
            style="width: 100%; margin-top: 10px"
            :header-cell-style="{ backgroundColor: 'var(--el-fill-color-light)' }"
            @selection-change="handleSelectionChange"
          >
            <!-- <el-table-column prop="warehouseId" label="仓库信息" align="center" min-width="180">
              <template #default="scope">
                <el-tree-select v-model="scope.row.warehouseId" :data="warehouseOptions"
                  :props="{ label: 'warehouseName', value: 'id', children: 'children' }" placeholder="请选择仓库名称"
                  :disabled="mode || disabledFlag" style="width: 100%;"
                  @node-click="(data) => handleWarehouseSelect(data, scope.row)" :filterable="true" :clearable="true"
                  :default-expand-all="true" node-key="id" value-key="id" :check-strictly="true"/>
              </template>
</el-table-column>

<el-table-column prop="locationId" label="库位" align="center" min-width="150">
  <template #default="scope">
                <el-select v-model="scope.row.locationId" placeholder="请选择库位" style="width: 100%"
                  :disabled="disabledFlag">
                  <el-option v-for="item in scope.row.locationOptions" :key="item.id" :label="item.locationName"
                    :value="item.id" />
                </el-select>
              </template>
</el-table-column> -->
            <!-- <el-table-column type="selection" width="55" align="center"></el-table-column> -->
            <!-- <el-table-column prop="materialType" label="物料分类" align="center" min-width="150"> -->
            <!-- <template #default="scope"> -->
            <!-- <el-select v-model="scope.row.materialType" placeholder="请选择物料分类" style="width: 100%"
                  :disabled="disabledFlag" @change="(val) => handleCategoryChange(val, scope.row)">
                  <el-option v-for="item in dict.type.material_type" :key="item.value" :label="item.label"
                    :value="item.value" />
                </el-select> -->
            <!-- <span v-if="scope.row.materialType === 0">成品</span>
                   <span v-else-if="scope.row.materialType === 1">半成品</span>
                   <span v-else-if="scope.row.materialType === 2">原材料</span>
                   <span v-else-if="scope.row.materialType === 3">辅料</span>
              </template>
            </el-table-column> -->
            <el-table-column
              prop="batchNo"
              label="批次号"
              align="center"
              min-width="140"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">
                {{ scope.row.batchNo }}
              </template>
            </el-table-column>
            <el-table-column
              prop="itemCode"
              label="物料编码"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                <span>{{ scope.row.itemCode }}</span>
                <!-- <el-select v-model="scope.row.materialCode" placeholder="请选择" clearable disabled filterable
                  @change="getSelectByCode(scope.row)" style="width: 100%">
                  <el-option v-for="item in scope.row.productCodeOptions" :key="item.productCode"
                    :label="item.productCode" :value="item.productCode" />
                </el-select> -->
              </template>
            </el-table-column>

            <el-table-column
              prop="itemName"
              label="物料名称"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                {{ scope.row.itemName }}
                <!-- <el-input v-model="scope.row.materialName" disabled size="small" /> -->
              </template>
            </el-table-column>

            <el-table-column
              prop="specModel"
              label="规格型号"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                {{ scope.row.specModel }}
                <!-- <el-input v-model="scope.row.materialSpec" disabled size="small" /> -->
              </template>
            </el-table-column>
            <el-table-column
              prop="stockQuantity"
              label="库存数量"
              align="center"
              min-width="120"
            >
              <template #default="scope">
                {{ scope.row.stockQuantity }}
              </template>
            </el-table-column>
            <!-- <el-table-column prop="planQty" label="入库数量" align="center" min-width="120">
              <template #default="scope">
                <el-input-number v-model="scope.row.num" :min="1" :precision="0" :max="scope.row.planQty" controls-position="right"
                  size="small" :disabled="disabledFlag" style="width: 100%" />
              </template>
            </el-table-column> -->

            <el-table-column
              prop="unit"
              label="单位"
              align="center"
              min-width="120"
            >
              <template #default="scope">
                {{ scope.row.unit }}
                <!-- <el-input v-model="scope.row.unit" disabled size="small" /> -->
              </template>
            </el-table-column>

            <el-table-column
              prop="warehouseName"
              label="仓库"
              align="center"
              min-width="140"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">
                {{ scope.row.warehouseName }}
              </template>
            </el-table-column>
            <el-table-column
              prop="locationName"
              label="库位"
              align="center"
              min-width="140"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">
                {{ scope.row.locationName }}
              </template>
            </el-table-column>
            <!-- <el-table-column prop="remark" label="备注" align="center" min-width="120">
              <template #default="scope">
                <el-input v-model="scope.row.remark" size="small" :disabled="disabledFlag" />
              </template>
            </el-table-column> -->

            <!-- <el-table-column label="操作" width="100" fixed="right" align="center">
              <template #default="scope">
                <el-button type="danger" link size="small" :disabled="disabledFlag"
                  @click="handleDeleteForm(scope.$index)">
                  删除
                </el-button>
              </template>
            </el-table-column> -->
          </el-table>

          <!-- <div class="first-text" style="margin-top: 10px;">
            <el-button type="primary" size="small" :icon="Plus" :disabled="disabledFlag" plain @click="onAdd">
              新增一项
            </el-button>
          </div> -->
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            size="small"
            type="primary"
            v-if="!disabledFlag"
            @click="submitForm"
            :loading="loading"
          >
            保存
          </el-button>
          <el-button size="small" @click="cancel">
            {{ disabledFlag ? "关闭" : "取消" }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { listBusWarehouseLocation } from "@/api/statistics/BusWarehouseLocation";
import { listSelectByCategory } from "@/api/statistics/busFinishedProduct";
import { listBusWarehouseTreeFa } from "@/api/statistics/BusWarehouse";
import { listBusWarehouse } from "@/api/statistics/BusWarehouse";
import { addBusInboundMainadd } from "@/api/statistics/BusInboundMain";
import { listBusInboundDetail } from "@/api/statistics/BusInboundDetail";
import {
  listWmsWaitInbound,
  addWmsWaitInbound,
  updateWmsWaitInbound,
  delWmsWaitInbound,
  getWmsWaitInbound,
} from "@/api/statistics/WmsWaitInbound";
import { listWmsWaitInboundItem } from "@/api/statistics/WmsWaitInboundItem";
import { addBusInboundMain } from "@/api/statistics/BusInboundMain";
import { getMaterialSelect } from "@/api/statistics/busInventory";
import { addSaveWithDetail } from "@/api/statistics/wmsStocktakePlan.js";

// Emits
const emit = defineEmits(["refresh"]);

// 字典数据
const { proxy } = getCurrentInstance();
const { sys_inbound_type } = proxy.useDict("sys_inbound_type");
const { material_type } = proxy.useDict("material_type");

const dict = reactive({
  type: {
    sys_inbound_type: sys_inbound_type,
    material_type: material_type,
  },
});
// 响应式数据
const loading = ref(false);
const showLoading = ref(false);
const showDialog = ref(false);
const title = ref("新建盘点计划");
const disabledFlag = ref(false);
const disabledTable = ref(false);
const selectTable = ref([]);
const formRef = ref(null);

const formRules = ref({
  id: [{ required: true, message: "请选择待入库单号", trigger: "change" }],
  warehouseId: [{ required: true, message: "请选择仓库", trigger: "change" }],
  // locationId: [{ required: true, message: "请选择库位", trigger: "change" }],
  // itemName: [{ required: true, message: "请选择物料名称", trigger: "change" }],
  planName: [
    { required: true, message: "请输入盘点计划名称", trigger: "input" },
  ],
  planTime: [{ required: true, message: "请选择盘点时间", trigger: "change" }],
  responsibleUserName: [
    { required: true, message: "请输入负责人", trigger: "input" },
  ],
});
const inboundOptions = ref([]);
const locationOptions = ref([]);
const productCodeOptions = ref([]);
const productNameOptions = ref([]);

// 仓库选择处理
// const handleWarehouseSelect = (selectedNode, row) => {
//   row.warehouseId = selectedNode.id
//   getLocationByProduct(row)
// }
// 根据分类查询产品列表
const getSelectByCategory = async (row) => {
  if (row.materialType === null || row.materialType === undefined) {
    return;
  }

  try {
    const res = await listSelectByCategory({ categoryId: row.materialType });
    // const res = await listSelectByCategory()
    if (res.code === 200 && row) {
      console.log("物料编码 :>> ", res.data);
      //表格当前行的物料编码选项赋值
      row.productCodeOptions = res.data || [];
    }
  } catch (error) {
    ElMessage.error("获取产品列表失败");
  }
};
const handleSelectionChange = (selection) => {
  console.log("selection :>> ", selection);
  selectTable.value = selection;
};
const handleInboundTypeChange = (val) => {
  console.log("物料名称 :>> ", val);
  if (!val) {
    formData.inboundType = "";
    productList.value = [];
    return;
  }
};

//查看物料名称
// 查询按钮点击事件
const handleQuery = () => {
  getCodeDataCode();
};

// 重置按钮点击事件
const handleReset = () => {
  // 重置表单数据
  formData.warehouseId = null;
  formData.locationId = null;
  formData.itemName = null;
  
  // 清空选项数据
  locationOptions.value = [];
  productNameOptions.value = [];
  productList.value = [];
  
  // 清空表单校验
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

const getCodeDataCode = async () => {
  // 基础校验
  if (!formData.warehouseId) {
    ElMessage.warning("请先选择仓库");
    return;
  }
  
  const param = {
    itemName: formData.itemName, //物料名称
    warehouseId: formData.warehouseId, //仓库id
    locationId: formData.locationId, //库位id
  };
  
  try {
    //查询物料列表
    const res = await getMaterialSelect(param);
    console.log("物料名称 :>> ", res);

    if (res.code === 200) {
      const tableData = res.data.map((item) => ({
        ...item,
      }));
      productList.value = tableData;
    }
  } catch (error) {
    ElMessage.error("获取物料信息失败");
  }
};

//根据入库单号查询物料信息
const getCodeData = async (id) => {
  console.log("物料编码 :>> ", id);
  try {
    //查询入库类型
    const resInboundType = await getWmsWaitInbound(id);
    console.log("入库类型 :>> ", resInboundType);
    if (resInboundType.code === 200) {
      formData.inboundType = resInboundType.data.inboundType;
    }

    //查询子表数据
    const res = await listWmsWaitInboundItem({ waitInboundId: id });
    console.log("物料信息 :>> ", res);
    if (res.code === 200 && res.rows.length > 0) {
      const tableData = res.rows.map((item) => ({
        ...item,
        num: null,
        remark: "",
      }));
      productList.value = tableData;
    }
  } catch (error) {
    ElMessage.error("获取物料信息失败");
  }
};

const handleWarehouseSelect = (data) => {
  const warehouseId = data;
  console.log("仓库id :>> ", warehouseId);
  formData.locationId = null;
  formData.itemName = null;
  // row.warehouseId = selectedNode.id
  productNameOptions.value = [];
  // productList.value = [];
  locationOptions.value = [];
  if (!warehouseId) return;
  getLocationByProduct(warehouseId);
  // 查询物料名称
  const param = { warehouseId };
  getMaterialSelect(param).then(res => {
    if (res.code === 200) {
      productNameOptions.value = res.data || [];
    }
  }).catch(error => {
    ElMessage.error("获取物料列表失败");
  });
};

// 根据仓库获取库位列表
const getLocationByProduct = async (id) => {
  if (!id) return;
  // if (!row.warehouseId) {
  //   row.locationId = ''
  //   row.locationOptions = []
  //   return
  // }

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
// 表单数据
const formData = reactive({
  planName: null,
  planTime: null,
  responsibleUserName: null,
  itemName: null,
  warehouseId: null,
  locationId: null,
  inboundType: null,
});

// 选项数据
const inboundTypeOptions = ref([
  { value: "调拨入库", label: "调拨入库" },
  { value: "生产入库", label: "生产入库" },
  { value: "退货入库", label: "退货入库" },
  { value: "采购入库", label: "采购入库" },
]);

const warehouseOptions = ref([]);
const productList = ref([]);

// 转换树形数据结构
const normalizer = (node) => {
  if (node.children && !node.children.length) {
    delete node.children;
  }
  return {
    id: node.id,
    label: node.warehouseName,
    children: node.children,
  };
};

//选择入库单据
const handleInboundTypeClick = async (event) => {
  console.log(event.target.value);
  //获取单据号
  //调用查询详情接口
  // const bbb = await getInboundTypeDetail(event.target.value)
  // console.log(bbb)
  // 填充到表格里
  // productList.value = bbb
  // 表格里组件状态改为已读
  // disabledTable.value = true
};

//根据库位查询物料名称
const getMaterialList = async (id) => {
  // 清空物料名称选项
  formData.itemName = null;
  productNameOptions.value = [];
  // productList.value = [];
  if (!id) return;
  try {
    const res = await getMaterialSelect({ locationId: id });
    console.log("res", res);
    if (res.code === 200) {
      productNameOptions.value = res.data || [];
      console.log("productNameOptions.value", productNameOptions.value);
    }
  } catch (error) {
    ElMessage.error("获取物料列表失败");
  }
};
//获取入库单号
const getInboundNo = async () => {
  try {
    const param = {
      pageSize: 99999,
      pageNum: 1,
    };
    const res = await listWmsWaitInbound(param);
    console.log(" 入库单号res", res);
    if (res.code === 200 && res.rows.length > 0) {
      inboundOptions.value = res.rows.map((item) => ({
        value: item.id,
        label: item.waitInboundNo,
      }));
      console.log(" inboundOptions.value :>> ", inboundOptions.value);
    }
  } catch (error) {
    ElMessage.error("获取入库单号失败");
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

// 获取仓库列表（普通列表）
const getWarehouseList = async () => {
  try {
    const res = await listBusWarehouse();
    if (res.code === 200) {
      // 处理仓库数据
    }
    await getWarehouseTree();
  } catch (error) {
    ElMessage.error("获取仓库列表失败");
  }
};

// 根据产品编码查询详情
const getSelectByCode = async (row) => {
  if (!row.materialCode) {
    row.materialName = "";
    row.materialSpec = "";
    row.unit = "";
    return;
  }

  try {
    const res = await listSelectByCategory({
      productCode: row.materialCode,
      categoryId: row.materialType,
    });

    if (res.code === 200 && res.data && res.data.length > 0) {
      row.productNameOptions = res.data;
      row.materialName = res.data[0].productName;
      row.materialSpec = res.data[0].specification;
      row.unit = res.data[0].unit;
    }
  } catch (error) {
    ElMessage.error("获取产品详情失败");
  }
};

// 物料分类变化
const handleCategoryChange = async (val, row) => {
  row.productCodeOptions = [];
  row.materialCode = "";
  row.materialName = "";
  row.materialSpec = "";
  row.planQty = 1;
  row.unit = "";
  //查询所有物料编码数据
  try {
    const res = await listSelectByCategory({ categoryId: val });
    if (res.code === 200 && row) {
      console.log("物料编码1111 :>> ", res.data);
      row.productCodeOptions = res.data || [];
    }
  } catch (error) {
    ElMessage.error("获取物料数据失败");
  }
};

// 新增一行
const onAdd = () => {
  const newRow = reactive({
    materialType: "",
    materialCode: "",
    materialName: "",
    planQty: 0,
    materialSpec: "",
    unit: "",
    remark: "",
    productCodeOptions: [],
    productNameOptions: [],
  });

  productList.value.push(newRow);
  //getSelectByCategory(newRow)
};

// 删除行
const handleDeleteForm = (index) => {
  if (productList.value.length > 1) {
    productList.value.splice(index, 1);
  } else {
    ElMessage.warning("至少保留一行数据");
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
      productCodeOptions: [],
      productNameOptions: [],
    });

    // 异步加载联动数据
    getSelectByCategory(row);
    if (row.materialCode) {
      getSelectByCode(row);
    }

    return row;
  });
};

// 获取详情数据
const getDetailList = async (id, mode) => {
  try {
    showLoading.value = true;
    const res = await listBusInboundDetail({ inboundId: id });
    if (res.code === 200) {
      initProductList(res.rows || [], mode);
    }
  } catch (error) {
    ElMessage.error("获取详情失败");
  } finally {
    showLoading.value = false;
  }
};

// const getSerialNo = () => {
//   formData.levelCode = 'RK' + generateRandomString3()
// }
// 生成随机字符串（辅助函数）
const generateRandomString3 = () => {
  return Math.random().toString(36).substring(2, 5).toUpperCase();
};

// 打开对话框
const openDialog = (type, row = null) => {
  showDialog.value = true;
  disabledFlag.value = type === "view";

  // 重置表单
  // formData.materialType = null
  // formData.waitInboundNo = 'RK' + generateRandomString3() //入库单据
  // formData.inboundType = ''
  formData.warehouseId = null;
  formData.locationId = null;
  formData.itemName = null;
  formData.inboundType = null;
  formData.planName = null;
  formData.responsibleUserName = null;
  formData.planTime = null;
  productList.value = [];

  if (type === "add") {
    title.value = "新建盘点计划";
    // 添加默认一行
    // onAdd()
  } else if (type === "edit") {
    title.value = "修改入库";
    if (row) {
      formData.itemName = row.itemName;
      formData.warehouseId = row.warehouseId;
      formData.locationId = row.locationId;
      formData.inboundType = row.inboundType;
      getDetailList(row.id, type);
    }
  } else if (type === "view") {
    title.value = "查看入库";
    if (row) {
      formData.itemName = row.itemName;
      formData.warehouseId = row.warehouseId;
      formData.inboundType = row.inboundType;
      formData.locationId = row.locationId;
      getDetailList(row.id, type);
    }
  }

  // 清除校验
  nextTick(() => {
    if (formRef.value && type !== "view") {
      formRef.value.clearValidate();
    }
  });
};

// 取消
const cancel = () => {
  showDialog.value = false;
  loading.value = false;
  productList.value = [];
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return;

  try {
    const valid = await formRef.value
      .validate()
      .then(() => true)
      .catch(() => false);
    if (!valid) return ElMessage.warning("请完善表单信息");

    // 校验明细数据
    if (!productList.value || productList.value.length === 0) {
      return ElMessage.warning("请选择要盘点的物料");
    }
    console.log("productList.value :>> ", productList.value);
    const params = {
      // 主表
      planName: formData.planName, //计划名称
      planTime: formData.planTime, //计划时间
      responsibleUserName: formData.responsibleUserName, //负责人
      warehouseId: formData.warehouseId, //仓库

      // 子表
      detailList: productList.value.map((item) => ({
        quantity: item.num,
        itemCode: item.itemCode,
        itemName: item.itemName,
        spec: item.specModel,
        // inventoryType: item.materialType,
        warehouseId: item.warehouseId,
        locationId: item.locationId,
        warehouseCode: item.warehouseCode,
        locationCode: item.locationCode,
        unit: item.unit,
        batchNo: item.batchNo,
        systemQty: item.stockQuantity,
        remark: item.remark,
      })),
    };
    loading.value = true;

    const res = await addSaveWithDetail(params);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      cancel();
      emit("refresh");
    } else {
      ElMessage.error(res.msg || "保存失败");
    }
  } catch (error) {
    console.log("表单验证失败:", error);
    ElMessage.warning("请完善表单信息");
  } finally {
    loading.value = false;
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

// 初始化
onMounted(() => {
  // getWarehouseList()
  getWarehouseTree();
  getInboundNo();
});

// 暴露方法给父组件
defineExpose({
  openDialog,
});
</script>

<style scoped>
.first-text {
  margin: 5px 0;
}

/* 解决在 table 中可能出现的高度塌陷 */
:deep(.vue-treeselect__control) {
  height: 32px !important;
  line-height: 32px !important;
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__inner) {
  text-align: center;
}

.topHeader {
  padding: 5px 0px 20px 25px;
  font-size: 16px;
  font-weight: 600;
}
</style>
