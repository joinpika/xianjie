<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入名称" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="开始时间" style="width: 308px">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="danger" plain icon="el-icon-delete" size="small" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['system:deployment:remove']">删除
        </el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="todoList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="任务编号" align="center" prop="taskId" :show-overflow-tooltip="true" />
      <el-table-column label="流程名称" align="center" prop="procDefName" />
      <el-table-column label="当前节点" align="center" prop="taskName" />
      <el-table-column label="流程版本" align="center">
        <template #default="scope">
          <el-tag size="small">v{{ scope.row.procDefVersion }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="流程发起人" align="center">
        <template #default="scope">
          <label>{{ scope.row.startUserName }} <el-tag type="info" size="small">{{ scope.row.startDeptName
          }}</el-tag></label>
        </template>
      </el-table-column>
      <el-table-column label="接收时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button size="small" type="text" icon="el-icon-edit-outline" @click="handleProcess(scope.row)">处理
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup name="Deploy">
import { ref, reactive, toRefs, getCurrentInstance, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  todoList as apiTodoList, // renamed to avoid conflict with the ref
  complete,
  returnList,
  returnTask,
  rejectTask,
  getDeployment,
  delDeployment,
  exportDeployment
} from "@/api/flowable/todo";

const { proxy } = getCurrentInstance();
const router = useRouter();
const dateRange = ref([])
// 遮罩层
const loading = ref(true);
// 选中数组
const ids = ref([]);
// 非单个禁用
const single = ref(true);
// 非多个禁用
const multiple = ref(true);
// 显示搜索条件
const showSearch = ref(true);
// 总条数
const total = ref(0);
// 流程待办任务表格数据
const todoList = ref([]);
// 弹出层标题
const title = ref("");
// 是否显示弹出层
const open = ref(false);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: null,
    category: null
  },
  form: {},
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

onMounted(() => {
  getList();
});

/** 查询流程定义列表 */
function getList() {
  loading.value = true;
  const param = {
    ...queryParams.value,
    startTime: dateRange.value[0],
    endTime: dateRange.value[1]
  }
  apiTodoList(param).then(response => {
    todoList.value = response.data.records;
    total.value = response.data.total;
    loading.value = false;
  });
}

// 跳转到处理页面
function handleProcess(row) {
  router.push({
    // path: '/salesManagement/review',
    path: '/review',
    query: {
      item: JSON.stringify(row)
    }
  });
  // router.push({ path: '/flowable/task/todo/detail/index',
  //   query: {
  //     procInsId: row.procInsId,
  //     executionId: row.executionId,
  //     deployId: row.deployId,
  //     taskId: row.taskId,
  //     taskName: row.taskName,
  //     startUser: row.startUserName + '-' + row.startDeptName,
  //   }})
}

// 取消按钮
function cancel() {
  open.value = false;
  reset();
}

// 表单重置
function reset() {
  form.value = {
    id: null,
    name: null,
    category: null,
    key: null,
    tenantId: null,
    createTime: null,
    derivedFrom: null,
    derivedFromRoot: null,
    parentDeploymentId: null,
    engineVersion: null
  };

  proxy.resetForm("form");
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryForm");
  dateRange.value = []
  handleQuery();
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.taskId);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
}

/** 删除按钮操作 */
function handleDelete(row) {
  const deleteIds = row.taskId || ids.value;
  proxy.$modal.confirm('是否确认删除流程定义编号为"' + deleteIds + '"的数据项?').then(function () {
    return delDeployment(deleteIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => { });
}
</script>
