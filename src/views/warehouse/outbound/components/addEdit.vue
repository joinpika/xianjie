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
        label-width="100px"
        :rules="formRules"
      >
        <el-row :gutter="10">
          <el-col :span="12"> </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item label="出库类型" prop="outboundType">
              <el-select
                v-model="formData.outboundType"
                placeholder="请选择出库类型"
                clearable
                style="width: 100%"
                :disabled="disabledFlag"
              >
                <el-option
                  v-for="item in dict.type.sys_outbound_type"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <!-- <el-form-item label="采购单号" prop="billNo">
                <el-input v-model="formData.billNo" placeholder="请输入采购单号" style="width: 100%" :disabled="disabledFlag" />
            </el-form-item> -->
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
          </el-col>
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
            :header-cell-style="{ backgroundColor: '#f5f7fa' }"
          >
            <el-table-column
              prop="materialType"
              label="物料分类"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                <el-select
                  v-model="scope.row.materialType"
                  placeholder="请选择物料分类"
                  style="width: 100%"
                  :disabled="disabledFlag"
                  @change="(val) => handleCategoryChange(val, scope.row)"
                >
                  <el-option
                    v-for="item in dict.type.material_type"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column
              prop="materialCode"
              label="物料编码"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                <el-select
                  v-model="scope.row.materialCode"
                  placeholder="请选择"
                  clearable
                  filterable
                  @change="getSelectByCode(scope.row)"
                  :disabled="disabledFlag"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in scope.row.productCodeOptions"
                    :key="item.productCode"
                    :label="item.productCode"
                    :value="item.productCode"
                  />
                </el-select>
              </template>
            </el-table-column>

            <el-table-column
              prop="materialName"
              label="物料名称"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.materialName"
                  disabled
                  size="small"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="materialSpec"
              label="规格型号"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.materialSpec"
                  disabled
                  size="small"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="totalQuantity"
              label="库存总数量"
              align="center"
              min-width="150"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.totalQuantity"
                  disabled
                  size="small"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="quantity"
              label="出库数量"
              align="center"
              min-width="120"
            >
              <template #default="scope">
                <el-input-number
                  v-model="scope.row.quantity"
                  :min="scope.row.totalQuantity > 0 ? 1 : 0"
                  :precision="0"
                  controls-position="right"
                  :max="
                    scope.row.totalQuantity > 0 ? scope.row.totalQuantity : 0
                  "
                  size="small"
                  :disabled="disabledFlag || !(scope.row.totalQuantity > 0)"
                  style="width: 100%"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="unit"
              label="单位"
              align="center"
              min-width="120"
            >
              <template #default="scope">
                <el-input v-model="scope.row.unit" disabled size="small" />
              </template>
            </el-table-column>
            <!-- <el-table-column
              prop="batchNo"
              label="批次号"
              align="center"
              min-width="140"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">
                <el-input v-model="scope.row.batchNo" disabled size="small" />
              </template>
            </el-table-column> -->
            <el-table-column
              prop="remark"
              label="备注"
              align="center"
              min-width="120"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.remark"
                  size="small"
                  :disabled="disabledFlag"
                />
              </template>
            </el-table-column>

            <el-table-column
              label="操作"
              width="100"
              fixed="right"
              align="center"
            >
              <template #default="scope">
                <el-button
                  type="danger"
                  link
                  size="small"
                  :disabled="disabledFlag"
                  @click="handleDeleteForm(scope.$index)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="first-text" style="margin-top: 10px">
            <el-button
              type="primary"
              size="small"
              :icon="Plus"
              :disabled="disabledFlag"
              plain
              @click="onAdd"
            >
              新增一项
            </el-button>
          </div>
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
import { Treeselect } from "vue3-treeselect";
import "vue3-treeselect/dist/vue3-treeselect.css";
import { listBusWarehouseLocation } from "@/api/statistics/BusWarehouseLocation";
import { listSelectByCategory } from "@/api/statistics/busFinishedProduct";
import { listBusWarehouseTreeFa } from "@/api/statistics/BusWarehouse";
import { listBusWarehouse } from "@/api/statistics/BusWarehouse";
import { addBusInboundMainadd } from "@/api/statistics/BusInboundMain";
import { listBusInboundDetail } from "@/api/statistics/BusInboundDetail";
import { listStockTotal } from "@/api/bus/stock.js";
import { addFifo } from "@/api/statistics/busInventory";
import {
  getBusOutboundList,
  delBusOutbound,
  exportBusOutbound,
  getBusOutboundDetail,
} from "@/api/statistics/busInventory.js";
import {
  listBusOutboundMain,
  addBusOutboundMain,
} from "@/api/statistics/BusOutboundMain.js";
import {
  listWmsWaitInbound,
  addWmsWaitInbound,
  updateWmsWaitInbound,
  delWmsWaitInbound,
} from "@/api/statistics/WmsWaitInbound";
// Emits
const emit = defineEmits(["refresh"]);

// 字典数据
const { proxy } = getCurrentInstance();
const { sys_outbound_type } = proxy.useDict("sys_outbound_type");
const { material_type } = proxy.useDict("material_type");

const dict = reactive({
  type: {
    sys_outbound_type: sys_outbound_type,
    material_type: material_type,
  },
});
// 响应式数据
const loading = ref(false);
const showLoading = ref(false);
const showDialog = ref(false);
const title = ref("新增出库");
const disabledFlag = ref(false);
const disabledTable = ref(false);
const formRef = ref(null);

// 表单数据
const formData = reactive({
  materialType: null,
  waitInboundNo: "",
  billNo: "",
  outboundType: null,
  inboundType: 1,
  remark: "",
  id: null,
});

// 表单验证规则
const formRules = reactive({
  // waitInboundNo: [
  //   { required: true, message: "请选择入库单据", trigger: "change" },
  // ],
  outboundType: [
    { required: true, message: "请选择出库类型", trigger: "change" },
  ],
  // materialType: [
  //   { required: true, message: "请选择物料分类", trigger: "change" },
  // ],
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

//根据根据物料编码查询所有批次可出库总和
const getStockTotal = async (row) => {
  if (!row.materialCode) return;

  const res = await listStockTotal({
    itemCode: row.materialCode,
  });
  if (res.code === 200) {
    console.log(res, "res");
    // row.quantity = res.data
    return res.data || 0;
  }
};
// 获取仓库列表（树形结构）
const getWarehouseTree = async () => {
  try {
    const response = await listBusWarehouseTreeFa();
    if (response.code === 200) {
      warehouseOptions.value = handleTree(response.data, "id");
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

// 根据产品编码查询详情
const getSelectByCode = async (row) => {
  if (!row.materialCode) {
    row.materialName = "";
    row.materialSpec = "";
    row.unit = "";
    row.totalQuantity = "";
    return;
  }

  try {
    const res = await listSelectByCategory({
      productCode: row.materialCode,
      categoryId: row.materialType,
    });
    if (res.code === 200 && res.data && res.data.length > 0) {
      const quality = await getStockTotal(row);
      console.log("库存数量 :>> ", quality);
      row.totalQuantity = quality;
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
  row.totalQuantity = 1;
  row.unit = "";
  row.quantity = null;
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
    totalQuantity: 0,
    materialSpec: "",
    unit: "",
    remark: "",
    batchNo: "",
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
  formData.materialType = null;
  formData.waitInboundNo = "RK" + generateRandomString3(); //入库单据
  formData.outboundType = null;
  formData.remark = "";
  formData.inboundNo = "";
  formData.billNo = "";
  formData.id = null;
  productList.value = [];

  if (type === "add") {
    title.value = "新增出库";
    // 添加默认一行
    // onAdd()
  } else if (type === "edit") {
    title.value = "修改入库";
    if (row) {
      formData.id = row.id;
      formData.inboundNo = row.inboundNo;
      formData.billNo = row.billNo;
      formData.materialType = row.materialType;
      getDetailList(row.id, type);
    }
  } else if (type === "view") {
    title.value = "查看入库";
    if (row) {
      formData.id = row.id;
      formData.inboundNo = row.inboundNo;
      formData.billNo = row.billNo;
      formData.materialType = row.materialType;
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
const submitForm = () => {
  if (!formRef.value) return;

  formRef.value.validate(async (valid) => {
    if (valid) {
      // 校验明细数据
      if (!productList.value || productList.value.length === 0) {
        return ElMessage.warning("请至少新增一项出库明细");
      }

      for (let item of productList.value) {
        if (!item.materialCode || !item.totalQuantity || !item.materialType) {
          return ElMessage.warning("请完善出库信息");
        }
        if (item.totalQuantity <= 0) {
          // if (item.quantity <= 0) {
          return ElMessage.warning("出库数量必须大于0");
        }
        if (item.totalQuantity > item.quantity) {
          // if (item.quantity <= 0) {
          return ElMessage.warning("出库数量不能大于库存总数量");
        }
      }

      // 构建提交参数
      const params = {
        // 主表
        // busOutboundMain: {
        //materialType: formData.materialType,//物料分类
        outboundType: formData.outboundType, //出库类型
        // inboundType: 1 //入库类型
        // },
        // 子表
        detailList: productList.value.map((item) => ({
          itemCode: item.materialCode,
          // itemName: item.materialName,
          // spec: item.materialSpec,
          // inventoryType: item.materialType,
          // unit: item.unit,
          // batchNo: item.batchNo,
          // totalQuantity: item.totalQuantity,
          quantity: item.quantity,
          // remark: item.remark,
        })),
      };

      // 如果有ID，添加ID
      // if (formData.id) {
      //   params.busInboundMain.id = formData.id;
      // }

      loading.value = true;

      try {
        const res = await addFifo(params);
        if (res.code === 200) {
          ElMessage.success("保存成功");
          cancel();
          emit("refresh");
        } else {
          ElMessage.error(res.msg || "保存失败");
        }
      } catch (error) {
        console.error("保存失败:", error);
        ElMessage.error("保存失败");
      } finally {
        loading.value = false;
      }
    }
  });
};

// 树形数据处理函数（如果全局没有，需要实现）
const handleTree = (data, id) => {
  // 简单的树形结构处理
  const tree = [];
  const map = {};

  data.forEach((item) => {
    map[item.id] = { ...item, children: [] };
  });

  data.forEach((item) => {
    const parent = map[item.parentId];
    if (parent) {
      parent.children.push(map[item.id]);
    } else {
      tree.push(map[item.id]);
    }
  });

  return tree;
};

// 初始化
onMounted(() => {
  getWarehouseList();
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
</style>
