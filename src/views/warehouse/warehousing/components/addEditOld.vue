<template>
  <div>
    <el-dialog :title="title" v-model="showDialog" width="1200px" @close="cancel" class="dialog-material">
      <el-form ref="formRef" :model="formData" label-width="130px" :rules="formRules">
        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item label="入库类型：" prop="inboundType">
              <!-- <el-select v-model="formData.inventoryType" placeholder="请选择物料分类" style="width: 100%"
                :disabled="disabledFlag">
                <el-option label="成品" :value="0"></el-option>
                <el-option label="半成品" :value="1"></el-option>
                <el-option label="原料" :value="2"></el-option>
                <el-option label="辅料" :value="3"></el-option>
              </el-select> -->
              <span>{{ dict.type.sys_inbound_type.find(item => item.value == String(formData.inboundType))?.label }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="入库单号：" prop="inboundNo">
              <!-- <el-input v-model="formData.inboundNo" placeholder="请输入入库单号" style="width: 100%"
                :disabled="disabledFlag" /> -->
              <span>{{ formData.inboundNo }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="入库人：" prop="createBy">
              <!-- <el-input v-model="formData.createBy" placeholder="请输入创建人" style="width: 100%"
                :disabled="disabledFlag" /> -->
                <span>{{ formData.createBy }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="入库时间：" prop="createTime">
              <!-- <el-input v-model="formData.createTime" placeholder="请输入入库单号" style="width: 100%"
                :disabled="disabledFlag" /> -->
                <span>{{ formData.createTime }}</span>
            </el-form-item>
          </el-col>
        </el-row>

        <div>
          <auxiliary ref="rawDataRef" :categoryId="formData.inventoryType" :disabledFlag="disabledFlag"
            :key="formData.inventoryType"></auxiliary>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button size="small" type="primary" v-if="!disabledFlag" @click="submitForm"
            :loading="loading">保存</el-button>
          <el-button size="small" @click="cancel">{{ disabledFlag ? '关闭' : '取消' }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import auxiliary from "./auxiliary.vue";
import { listBusWarehouse } from "@/api/statistics/BusWarehouse";
import { addBusInboundMainadd } from "@/api/statistics/BusInboundMain";
import { listBusInboundDetail } from "@/api/statistics/BusInboundDetail";
// 字典数据
const { proxy } = getCurrentInstance()
const { sys_inbound_type } = proxy.useDict("sys_inbound_type")

const dict = reactive({
  type: {
    sys_inbound_type: sys_inbound_type
  }
})
// console.log(dict.type.sys_inbound_type,'111')
const emit = defineEmits(['refresh']);

// Refs
const rawDataRef = ref(null);
const formRef = ref(null);

// State
const loading = ref(false);
const showDialog = ref(false);
const title = ref("新增入库");
const disabledFlag = ref(false);
const warehouseOptions = ref([]);

const formData = reactive({
  inventoryType: null,
  inboundNo: "",
  createBy: "",
  createTime: "",
});

const formRules = reactive({
  // inventoryType: [
  //   { required: true, message: "请选择物料分类", trigger: "change" },
  // ],
  // inboundNo: [
  //   { required: true, message: "请输入入库单号", trigger: "blur" },
  // ],
});

// Init
listBusWarehouse().then((res) => {
  if (res.code === 200) {
    warehouseOptions.value = res.rows;
  }
});

const openDialog = (type, row = null) => {
  showDialog.value = true;
  // formData.inventoryType = null;
  // formData.inboundNo = "";

  if (type === "add") {
    title.value = "新增入库";
    disabledFlag.value = false;
  } else if (type === "edit") {
    title.value = "修改入库";
    disabledFlag.value = false;
    if (row) {
      Object.assign(formData, row);
      nextTick(() => {
        if (rawDataRef.value) {
          rawDataRef.value.initData(row.busInboundDetailList || []);
        }
      });
    }
  } else if (type === "view") {
    title.value = "查看详情";
    disabledFlag.value = true;
    console.log('查看数据 :>> ', row);
    if (row) {
      Object.assign(formData, row);
      getDetailList(row.id);
    }
  }

  nextTick(() => {
    if (formRef.value && type !== "view") {
      formRef.value.clearValidate();
    }
  });
};

const cancel = () => {
  showDialog.value = false;
  formData.inventoryType = null;
  formData.inboundNo = "";
  title.value = "新增采购入库";
  loading.value = false;
  formRef.value?.resetFields();
};

const getDetailList = (id) => {
  listBusInboundDetail({ boundId: id }).then((res) => {
    if (res.code === 200) {
      const detailList = res.rows;
      nextTick(() => {
        if (rawDataRef.value) {
          rawDataRef.value.initData(detailList, "view");
        }
      });
    }
  });
};

const submitForm = () => {
  if (!formRef.value) return;

  formRef.value.validate((valid) => {
    if (valid) {
      const detailList = rawDataRef.value ? rawDataRef.value.productList : [];

      if (!detailList || detailList.length === 0) {
        return ElMessage.warning("请至少新增一项入库明细");
      }
      for (let item of detailList) {
        if (!item.warehouseId || !item.locationId || !item.itemCode || !item.itemName || !item.quantity) {
          return ElMessage.warning("请完善入库明细信息");
        }
      }

      const params = {
        busInboundMain: {
          inboundNo: formData.inboundNo,
          inventoryType: formData.inventoryType
        },
        busInboundDetailList: detailList.map(item => ({
          warehouseId: item.warehouseId,
          locationId: item.locationId,
          itemCode: item.itemCode,
          itemName: item.itemName,
          spec: item.specification,
          quantity: item.quantity
        }))
      };

      loading.value = true;
      addBusInboundMainadd(params).then(res => {
        if (res.code === 200) {
          ElMessage.success("保存成功");
          cancel();
          emit("refresh");
        }
      }).catch((error) => {
        console.error("保存失败:", error);
        ElMessage.error("保存失败");
      }).finally(() => {
        loading.value = false;
      });
    }
  });
};

defineExpose({
  openDialog
});
</script>

<style scoped></style>
