<template>
  <div class="app-container">
    <el-card shadow="never" class="search-wrapper">
      <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch">
        <el-form-item label="规则名称" prop="ruleName">
          <el-input
            v-model="queryParams.ruleName"
            placeholder="请输入规则名称"
            clearable
            style="width: 220px"
            @keyup.enter="getList"
          />
        </el-form-item>
        <el-form-item label="规则类型" prop="ruleType">
          <el-select v-model="queryParams.ruleType" placeholder="请选择" clearable style="width: 200px">
            <el-option v-for="item in ruleTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="启用状态" prop="enabled">
          <el-select v-model="queryParams.enabled" placeholder="请选择" clearable style="width: 160px">
            <el-option label="禁用" :value="0" />
            <el-option label="启用" :value="1" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleQuery">搜索</el-button>
          <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-wrapper">
      <el-row :gutter="10" class="mb8">
        <el-col :span="1.5">
          <el-button type="primary" :icon="Plus" @click="handleAdd">新增</el-button>
        </el-col>
      </el-row>

      <el-table v-loading="loading" :data="tableData" :header-cell-style="{ backgroundColor: '#f5f7fa' }">
        <el-table-column label="规则ID" prop="ruleId" align="center" width="90" />
        <el-table-column label="规则名称" prop="ruleName" align="center" min-width="220" :show-overflow-tooltip="true" />
        <el-table-column label="规则类型" prop="ruleType" align="center" width="150">
          <template #default="scope">
            {{ getRuleTypeLabel(scope.row.ruleType) }}
          </template>
        </el-table-column>
        <el-table-column label="更新机制" prop="updateType" align="center" width="140" />
        <el-table-column label="周期单位" prop="cycleUnit" align="center" width="110" />
        <el-table-column label="流水位数" prop="serialDigit" align="center" width="110" />
        <el-table-column label="前缀" prop="customPrefix" align="center" width="120" :show-overflow-tooltip="true" />
        <el-table-column label="后缀" prop="customSuffix" align="center" width="120" :show-overflow-tooltip="true" />
        <el-table-column label="启用" prop="enabled" align="center" width="90">
          <template #default="scope">
            <el-tag v-if="Number(scope.row.enabled) === 1" type="success">启用</el-tag>
            <el-tag v-else type="info">禁用</el-tag>
          </template>
        </el-table-column>
        <!-- <el-table-column label="备注" prop="remark" align="center" min-width="160" :show-overflow-tooltip="true" /> -->
        <el-table-column label="创建时间" prop="createTime" align="center" width="170" />
        <el-table-column label="操作" align="center" fixed="right" width="160">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">修改</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </el-card>

    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="900px" @close="handleDialogClose">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="规则名称" prop="ruleName">
              <el-input v-model="formData.ruleName" placeholder="如：入库批次规则" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规则类型" prop="ruleType">
              <el-select v-model="formData.ruleType" placeholder="请选择" style="width: 100%">
                <el-option v-for="item in ruleTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="更新机制" prop="updateType">
              <el-select v-model="formData.updateType" placeholder="请选择" clearable style="width: 100%">
                <el-option v-for="item in updateTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="周期单位" prop="cycleUnit">
              <el-select v-model="formData.cycleUnit" placeholder="请选择" clearable style="width: 100%">
                <el-option label="年" value="年" />
                <el-option label="月" value="月" />
                <el-option label="日" value="日" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="年份位数" prop="yearDigit">
              <el-select v-model="formData.yearDigit" placeholder="请选择" clearable style="width: 100%">
                <el-option label="2位" :value="2" />
                <el-option label="4位" :value="4" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="流水号位数" prop="serialDigit">
              <el-input-number v-model="formData.serialDigit" :min="1" :precision="0" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="自定义前缀" prop="customPrefix">
              <el-input v-model="formData.customPrefix" placeholder="如：WH-" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="自定义后缀" prop="customSuffix">
              <el-input v-model="formData.customSuffix" placeholder="如：-CK" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="打印模板ID" prop="printTemplate">
              <el-input v-model="formData.printTemplate" placeholder="仅条码类规则有效" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否启用" prop="enabled">
              <el-radio-group v-model="formData.enabled">
                <el-radio :label="1">启用</el-radio>
                <el-radio :label="0">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">组成字段</el-divider>

        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item label="启用物料编码" prop="useMaterial">
              <el-radio-group v-model="formData.useMaterial">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="启用批次号" prop="useBatch">
              <el-radio-group v-model="formData.useBatch">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="启用流水号" prop="useSerial">
              <el-radio-group v-model="formData.useSerial">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item label="启用年" prop="useYear">
              <el-switch v-model="useYearBool" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="启用月" prop="useMonth">
              <el-switch v-model="useMonthBool" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="启用日" prop="useDay">
              <el-switch v-model="useDayBool" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="启用小时" prop="useHour">
              <el-switch v-model="useHourBool" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- <el-form-item label="备注" prop="remark">
          <el-input v-model="formData.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item> -->
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="submitLoading" @click="submitForm">保存</el-button>
          <el-button @click="dialogVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Search, Refresh, Plus } from "@element-plus/icons-vue";
import {
  listWmsRuleConfig,
  getWmsRuleConfig,
  addWmsRuleConfig,
  updateWmsRuleConfig,
  delWmsRuleConfig,
} from "@/api/statistics/wmsRuleConfig";

const loading = ref(false);
const total = ref(0);
const tableData = ref([]);
const showSearch = ref(true);
const queryRef = ref(null);

const queryParams = reactive({
  ruleName: "",
  ruleType: undefined,
  enabled: undefined,
  pageNum: 1,
  pageSize: 10,
});

const ruleTypeOptions = [
  { value: 1, label: "批次规则" },
  { value: 2, label: "物料条码规则" },
  { value: 3, label: "库位条码规则" },
  { value: 4, label: "托盘条码规则" },
];

const updateTypeOptions = [
  { value: "按日更新", label: "按日更新" },
  { value: "按月更新", label: "按月更新" },
  { value: "按年更新", label: "按年更新" },
];

const getRuleTypeLabel = (value) => {
  const item = ruleTypeOptions.find((x) => x.value === Number(value));
  return item ? item.label : value;
};

const getList = async () => {
  loading.value = true;
  try {
    const res = await listWmsRuleConfig({ ...queryParams });
    if (res.code === 200) {
      tableData.value = res.rows || [];
      total.value = res.total || 0;
    } else {
      ElMessage.error(res.msg || "获取列表失败");
    }
  } catch (e) {
    ElMessage.error("获取列表失败");
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryParams.ruleName = "";
  queryParams.ruleType = undefined;
  queryParams.enabled = undefined;
  queryParams.pageNum = 1;
  queryParams.pageSize = 10;
  nextTick(() => {
    queryRef.value?.clearValidate?.();
  });
  getList();
};

const dialogVisible = ref(false);
const dialogTitle = ref("新增规则");
const submitLoading = ref(false);
const formRef = ref(null);

const formData = reactive({
  ruleId: null,
  ruleType: 1,
  ruleName: "",
  updateType: "",
  cycleUnit: "",
  yearDigit: 4,
  useMaterial: 1,
  useBatch: 1,
  useYear: 1,
  useMonth: 1,
  useDay: 1,
  useHour: 0,
  useSerial: 1,
  serialDigit: 6,
  customPrefix: "",
  customSuffix: "",
  printTemplate: "",
  enabled: 1,
  remark: "",
});

const useYearBool = computed({
  get: () => Number(formData.useYear) === 1,
  set: (v) => {
    formData.useYear = v ? 1 : 0;
  },
});
const useMonthBool = computed({
  get: () => Number(formData.useMonth) === 1,
  set: (v) => {
    formData.useMonth = v ? 1 : 0;
  },
});
const useDayBool = computed({
  get: () => Number(formData.useDay) === 1,
  set: (v) => {
    formData.useDay = v ? 1 : 0;
  },
});
const useHourBool = computed({
  get: () => Number(formData.useHour) === 1,
  set: (v) => {
    formData.useHour = v ? 1 : 0;
  },
});

const formRules = reactive({
  ruleName: [{ required: true, message: "请输入规则名称", trigger: "blur" }],
  ruleType: [{ required: true, message: "请选择规则类型", trigger: "change" }],
  enabled: [{ required: true, message: "请选择是否启用", trigger: "change" }],
});

const resetForm = () => {
  Object.assign(formData, {
    ruleId: null,
    ruleType: 1,
    ruleName: "",
    updateType: "",
    cycleUnit: "",
    yearDigit: 4,
    useMaterial: 1,
    useBatch: 1,
    useYear: 1,
    useMonth: 1,
    useDay: 1,
    useHour: 0,
    useSerial: 1,
    serialDigit: 6,
    customPrefix: "",
    customSuffix: "",
    printTemplate: "",
    enabled: 1,
    remark: "",
  });
};

const handleAdd = () => {
  dialogTitle.value = "新增规则";
  resetForm();
  dialogVisible.value = true;
  nextTick(() => {
    formRef.value?.clearValidate?.();
  });
};

const handleEdit = async (row) => {
  dialogTitle.value = "修改规则";
  resetForm();
  dialogVisible.value = true;
  nextTick(() => {
    formRef.value?.clearValidate?.();
  });
  try {
    const res = await getWmsRuleConfig(row.ruleId);
    if (res.code === 200) {
      Object.assign(formData, res.data || {});
      if (formData.enabled === null || formData.enabled === undefined) formData.enabled = 1;
    } else {
      ElMessage.error(res.msg || "获取详情失败");
    }
  } catch (e) {
    ElMessage.error("获取详情失败");
  }
};

const handleDialogClose = () => {
  submitLoading.value = false;
  formRef.value?.clearValidate?.();
};

const submitForm = async () => {
  if (!formRef.value) return;
  const valid = await formRef.value
    .validate()
    .then(() => true)
    .catch(() => false);
  if (!valid) return;

  submitLoading.value = true;
  try {
    const payload = { ...formData };
    const res = payload.ruleId ? await updateWmsRuleConfig(payload) : await addWmsRuleConfig(payload);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      dialogVisible.value = false;
      getList();
    } else {
      ElMessage.error(res.msg || "保存失败");
    }
  } catch (e) {
    ElMessage.error("保存失败");
  } finally {
    submitLoading.value = false;
  }
};

const handleDelete = (row) => {
  ElMessageBox.confirm("确定删除该规则吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      const res = await delWmsRuleConfig(row.ruleId);
      if (res.code === 200) {
        ElMessage.success("删除成功");
        getList();
      } else {
        ElMessage.error(res.msg || "删除失败");
      }
    })
    .catch(() => {});
};

onMounted(() => {
  getList();
});
</script>

<style scoped>
.search-wrapper {
  margin-bottom: 12px;
}

.table-wrapper :deep(.el-table) {
  margin-top: 10px;
}
</style>
