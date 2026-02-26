<template>
  <div class="app-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span class="el-icon-document">待办任务</span>
        <el-tag style="margin-left:10px">发起人:{{ startUser }}</el-tag>
        <el-tag>任务节点:{{ taskName }}</el-tag>
        <el-button style="float: right;" size="mini" type="danger" @click="goBack">关闭</el-button>
      </div>
      <el-tabs tab-position="top" v-model="activeName" @tab-click="handleClick">
        <!--表单信息-->
        <el-tab-pane label="表单信息" name="1">
          <el-col :span="16" :offset="4">
            <v-form-render ref="vFormRef"/>
            <div style="margin-left:10%;margin-bottom: 20px;font-size: 14px;">
              <el-button type="primary" @click="handleComplete">审 批</el-button>
            </div>
          </el-col>
        </el-tab-pane>

        <!--流程流转记录-->
        <el-tab-pane label="流转记录" name="2">
          <!--flowRecordList-->
          <el-col :span="16" :offset="4">
            <div class="block">
              <el-timeline>
                <el-timeline-item
                  v-for="(item,index ) in flowRecordList"
                  :key="index"
                  :icon="setIcon(item.finishTime)"
                  :color="setColor(item.finishTime)"
                >
                  <p style="font-weight: 700">{{ item.taskName }}</p>
                  <el-card :body-style="{ padding: '10px' }">
                    <el-descriptions class="margin-top" :column="1" size="small" border>
                      <el-descriptions-item v-if="item.assigneeName" label-class-name="my-label">
                        <template slot="label"><i class="el-icon-user"></i>办理人</template>
                        {{ item.assigneeName }}
                        <el-tag type="info" size="mini">{{ item.deptName }}</el-tag>
                      </el-descriptions-item>
                      <el-descriptions-item v-if="item.candidate" label-class-name="my-label">
                        <template slot="label"><i class="el-icon-user"></i>候选办理</template>
                        {{ item.candidate }}
                      </el-descriptions-item>
                      <el-descriptions-item label-class-name="my-label">
                        <template slot="label"><i class="el-icon-date"></i>接收时间</template>
                        {{ item.createTime }}
                      </el-descriptions-item>
                      <el-descriptions-item v-if="item.finishTime" label-class-name="my-label">
                        <template slot="label"><i class="el-icon-date"></i>处理时间</template>
                        {{ item.finishTime }}
                      </el-descriptions-item>
                      <el-descriptions-item v-if="item.duration" label-class-name="my-label">
                        <template slot="label"><i class="el-icon-time"></i>耗时</template>
                        {{ item.duration }}
                      </el-descriptions-item>
                      <el-descriptions-item v-if="item.comment" label-class-name="my-label">
                        <template slot="label"><i class="el-icon-tickets"></i>处理意见</template>
                        {{ item.comment.comment }}
                      </el-descriptions-item>
                    </el-descriptions>
                  </el-card>
                </el-timeline-item>
              </el-timeline>
            </div>
          </el-col>
        </el-tab-pane>
        <!--流程图-->
        <el-tab-pane label="流程图" name="3">
          <bpmn-viewer :flowData="flowData" :procInsId="taskForm.procInsId"/>
        </el-tab-pane>
      </el-tabs>
      <!--审批任务-->
      <el-dialog :title="completeTitle" :visible.sync="completeOpen" width="60%" append-to-body>
        <el-form ref="taskForm" :model="taskForm">
          <el-form-item prop="targetKey">
            <flow-user v-if="checkSendUser" :checkType="checkType" @handleUserSelect="handleUserSelect"></flow-user>
            <flow-role v-if="checkSendRole" @handleRoleSelect="handleRoleSelect"></flow-role>
          </el-form-item>
          <el-form-item label="处理意见" label-width="80px" prop="comment"
                        :rules="[{ required: true, message: '请输入处理意见', trigger: 'blur' }]">
            <el-input type="textarea" v-model="taskForm.comment" placeholder="请输入处理意见"/>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="completeOpen = false">取 消</el-button>
          <el-button type="primary" @click="taskComplete">确 定</el-button>
        </span>
      </el-dialog>
      <!--退回流程-->
      <el-dialog :title="returnTitle" :visible.sync="returnOpen" width="40%" append-to-body>
        <el-form ref="taskForm" :model="taskForm" label-width="80px">
          <el-form-item label="退回节点" prop="targetKey">
            <el-radio-group v-model="taskForm.targetKey">
              <el-radio-button
                v-for="item in returnTaskList"
                :key="item.id"
                :label="item.id"
              >{{ item.name }}
              </el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="退回意见" prop="comment"
                        :rules="[{ required: true, message: '请输入意见', trigger: 'blur' }]">
            <el-input style="width: 50%" type="textarea" v-model="taskForm.comment" placeholder="请输入意见"/>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
              <el-button @click="returnOpen = false">取 消</el-button>
              <el-button type="primary" @click="taskReturn">确 定</el-button>
          </span>
      </el-dialog>
      <!--驳回流程-->
      <el-dialog :title="rejectTitle" :visible.sync="rejectOpen" width="40%" append-to-body>
        <el-form ref="taskForm" :model="taskForm" label-width="80px">
          <el-form-item label="驳回意见" prop="comment"
                        :rules="[{ required: true, message: '请输入意见', trigger: 'blur' }]">
            <el-input style="width: 50%" type="textarea" v-model="taskForm.comment" placeholder="请输入意见"/>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
            <el-button @click="rejectOpen = false">取 消</el-button>
            <el-button type="primary" @click="taskReject">确 定</el-button>
          </span>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup name="Record">
import { ref, reactive, toRefs, getCurrentInstance, onMounted, nextTick, set as vueSet } from 'vue';
import { useRoute } from 'vue-router';
import { flowRecord } from "@/api/flowable/finished";
import FlowUser from '@/components/flow/User';
import FlowRole from '@/components/flow/Role';
import { flowXmlAndNode } from "@/api/flowable/definition";
import {
  complete,
  rejectTask,
  returnList,
  returnTask,
  getNextFlowNode,
  delegate,
  flowTaskForm
} from "@/api/flowable/todo";
import BpmnViewer from '@/components/Process/viewer';
import "@riophae/vue-treeselect/dist/vue-treeselect.css";

const { proxy } = getCurrentInstance();
const route = useRoute();

const eventName = ref("click");
// 流程数据
const flowData = ref({});
const activeName = ref('1');
// 遮罩层
const loading = ref(true);
const flowRecordList = ref([]); // 流程流转数据

const vFormRef = ref(null);

const data = reactive({
  rules: {}, // 表单校验
  taskForm: {
    returnTaskShow: false, // 是否展示回退表单
    delegateTaskShow: false, // 是否展示回退表单
    defaultTaskShow: true, // 默认处理
    comment: "", // 意见内容
    procInsId: "", // 流程实例编号
    instanceId: "", // 流程实例编号
    deployId: "",  // 流程定义编号
    taskId: "",// 流程任务编号
    procDefId: "",  // 流程编号
    targetKey: "",
    variables: {},
  },
  returnTaskList: [],  // 回退列表数据
  completeTitle: null,
  completeOpen: false,
  returnTitle: null,
  returnOpen: false,
  rejectOpen: false,
  rejectTitle: null,
  checkSendUser: false, // 是否展示人员选择模块
  checkSendRole: false,// 是否展示角色选择模块
  checkType: 'single', // 选择类型
  taskName: null, // 任务节点
  startUser: null, // 发起人信息,
  multiInstanceVars: '', // 会签节点
  formJson: {}
});

const {
  rules, taskForm, returnTaskList, completeTitle, completeOpen,
  returnTitle, returnOpen, rejectOpen, rejectTitle, checkSendUser,
  checkSendRole, checkType, taskName, startUser, multiInstanceVars, formJson
} = toRefs(data);

onMounted(() => {
  if (route.query) {
    taskName.value = route.query.taskName;
    startUser.value = route.query.startUser;
    taskForm.value.deployId = route.query.deployId;
    taskForm.value.taskId = route.query.taskId;
    taskForm.value.procInsId = route.query.procInsId;
    taskForm.value.executionId = route.query.executionId;
    taskForm.value.instanceId = route.query.procInsId;
    // 流程任务获取变量信息
    if (taskForm.value.taskId) {
      getFlowTaskForm(taskForm.value.taskId);
    }
    getFlowRecordList(taskForm.value.procInsId, taskForm.value.deployId);
  }
});

function handleClick(tab, event) {
  if (tab.name === '3') {
    flowXmlAndNode({ procInsId: taskForm.value.procInsId, deployId: taskForm.value.deployId }).then(res => {
      flowData.value = res.data;
    });
  }
}

function setIcon(val) {
  if (val) {
    return "el-icon-check";
  } else {
    return "el-icon-time";
  }
}

function setColor(val) {
  if (val) {
    return "#2bc418";
  } else {
    return "#b3bdbb";
  }
}

// 用户信息选中数据
function handleUserSelect(selection) {
  if (selection) {
    if (selection instanceof Array) {
      const selectVal = selection.map(item => item.userId.toString());
      if (multiInstanceVars.value) {
        taskForm.value.variables[multiInstanceVars.value] = selectVal;
      } else {
        taskForm.value.variables["approval"] = selectVal.join(',');
      }
    } else {
      taskForm.value.variables["approval"] = selection.userId.toString();
    }
  }
}

// 角色信息选中数据
function handleRoleSelect(selection, roleName) {
  if (selection) {
    if (selection instanceof Array) {
      const selectVal = selection.map(item => item.roleId.toString());
      taskForm.value.variables["approval"] = selectVal.join(',');
    } else {
      taskForm.value.variables["approval"] = selection;
    }
  }
}

/** 流程流转记录 */
function getFlowRecordList(procInsId, deployId) {
  const params = { procInsId: procInsId, deployId: deployId };
  flowRecord(params).then(res => {
    flowRecordList.value = res.data.flowList;
  }).catch(() => {
    goBack();
  });
}

/** 流程节点表单 */
function getFlowTaskForm(taskId) {
  if (taskId) {
    // 提交流程申请时填写的表单存入了流程变量中后续任务处理时需要展示
    flowTaskForm({ taskId: taskId }).then(res => {
      // 回显表单
      if (vFormRef.value) {
        vFormRef.value.setFormJson(res.data.formJson);
        formJson.value = res.data.formJson;
        nextTick(() => {
          // 加载表单填写的数据
          vFormRef.value.setFormData(res.data);
        });
      }
    });
  }
}

/** 委派任务 */
function handleDelegate() {
  taskForm.value.delegateTaskShow = true;
  taskForm.value.defaultTaskShow = false;
}

function handleAssign() {
}

/** 返回页面 */
function goBack() {
  // 关闭当前标签页并返回上个页面
  const obj = { path: "/task/todo", query: { t: Date.now() } };
  proxy.$tab.closeOpenPage(obj);
}

/** 驳回任务 */
function handleReject() {
  rejectOpen.value = true;
  rejectTitle.value = "驳回流程";
}

/** 驳回任务 */
function taskReject() {
  proxy.$refs["taskForm"].validate(valid => {
    if (valid) {
      rejectTask(taskForm.value).then(res => {
        proxy.$modal.msgSuccess(res.msg);
        goBack();
      });
    }
  });
}

/** 可退回任务列表 */
function handleReturn() {
  returnOpen.value = true;
  returnTitle.value = "退回流程";
  returnList(taskForm.value).then(res => {
    returnTaskList.value = res.data;
  });
}

/** 提交退回任务 */
function taskReturn() {
  proxy.$refs["taskForm"].validate(valid => {
    if (valid) {
      returnTask(taskForm.value).then(res => {
        proxy.$modal.msgSuccess(res.msg);
        goBack();
      });
    }
  });
}

/** 取消回退任务按钮 */
function cancelTask() {
  taskForm.value.returnTaskShow = false;
  taskForm.value.defaultTaskShow = true;
  returnTaskList.value = [];
}

/** 委派任务 */
function submitDeleteTask() {
  proxy.$refs["taskForm"].validate(valid => {
    if (valid) {
      delegate(taskForm.value).then(response => {
        proxy.$modal.msgSuccess(response.msg);
        goBack();
      });
    }
  });
}

/** 取消回退任务按钮 */
function cancelDelegateTask() {
  taskForm.value.delegateTaskShow = false;
  taskForm.value.defaultTaskShow = true;
  returnTaskList.value = [];
}

/** 加载审批任务弹框 */
function handleComplete() {
  completeOpen.value = true;
  completeTitle.value = "流程审批";
  submitForm();
}

/** 用户审批任务 */
function taskComplete() {
  const hasVariables = Object.keys(taskForm.value.variables).length > 0;
  
  if (!hasVariables && checkSendUser.value) {
    proxy.$modal.msgError("请选择流程接收人员!");
    return;
  }
  if (!hasVariables && checkSendRole.value) {
    proxy.$modal.msgError("请选择流程接收角色组!");
    return;
  }
  if (!taskForm.value.comment) {
    proxy.$modal.msgError("请输入审批意见!");
    return;
  }
  
  complete(taskForm.value).then(response => {
    proxy.$modal.msgSuccess(response.msg);
    goBack();
  });
}

/** 申请流程表单数据提交 */
function submitForm() {
  // 根据当前任务或者流程设计配置的下一步节点 todo 暂时未涉及到考虑网关、表达式和多节点情况
  const params = { taskId: taskForm.value.taskId };
  getNextFlowNode(params).then(res => {
    if (vFormRef.value) {
      vFormRef.value.getFormData().then(formData => {
        Object.assign(taskForm.value.variables, formData);
        taskForm.value.variables.formJson = formJson.value;
      }).catch(error => {
        // proxy.$modal.msgError(error)
      });
    }
    const data = res.data;
    if (data) {
      if (data.dataType === 'dynamic') {
        if (data.type === 'assignee') { // 指定人员
          checkSendUser.value = true;
          checkType.value = "single";
        } else if (data.type === 'candidateUsers') {  // 候选人员(多个)
          checkSendUser.value = true;
          checkType.value = "multiple";
        } else if (data.type === 'candidateGroups') { // 指定组(所属角色接收任务)
          checkSendRole.value = true;
        } else { // 会签
          // 流程设计指定的 elementVariable 作为会签人员列表
          multiInstanceVars.value = data.vars;
          checkSendUser.value = true;
          checkType.value = "multiple";
        }
      }
    }
  });
}

// 动态绑定操作按钮的点击事件
function handleButtonClick(method) {
  if (typeof eval(method) === 'function') {
    eval(method)();
  }
}
</script>
<style lang="scss" scoped>
.test-form {
  margin: 15px auto;
  width: 800px;
  padding: 15px;
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: "";
}

.clearfix:after {
  clear: both
}

.box-card {
  width: 100%;
  margin-bottom: 20px;
}

.el-tag + .el-tag {
  margin-left: 10px;
}

.my-label {
  background: #E1F3D8;
}
</style>
