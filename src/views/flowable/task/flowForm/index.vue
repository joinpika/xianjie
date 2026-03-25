<template>
  <div>
    <div style="position: relative; height: calc(100vh - 84px);">
      <v-form-designer ref="vfDesigner" :designer-config="designerConfig">
      </v-form-designer>
      <!-- 保留原来的悬浮按钮 -->
      <div
        style="position: absolute; top: 8px; right: 8px; z-index: 9999; display: flex; align-items: center; background: #fff; padding: 0 10px; border-radius: 4px;">
        <el-button type="primary" size="small" @click="saveFormJson"><i class="el-icon-s-promotion" />保存</el-button>
      </div>
    </div>

    <!--系统表单信息-->
    <el-dialog :title="formTitle" v-model="formOpen" width="500px" append-to-body>
      <el-form ref="configFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="表单名称" prop="formName">
          <el-input v-model="form.formName" placeholder="请输入表单名称" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup name="flowForm">
import { ref, reactive, toRefs, getCurrentInstance, onMounted, nextTick } from "vue";
import { useRoute } from 'vue-router';
import { addForm, getForm, updateForm } from "@/api/flowable/form";

const { proxy } = getCurrentInstance();
const route = useRoute();

const formTitle = ref("");
const formOpen = ref(false);

const vfDesigner = ref(null);

const data = reactive({
  form: {
    formId: null,
    formName: null,
    formContent: null,
    remark: null
  },
  rules: {
    formName: [
      { required: true, message: "表单名称不能为空", trigger: "blur" }
    ]
  },
  designerConfig: {
    generateSFCButton: false,
    exportCodeButton: false,  //是否显示导出代码按钮
    toolbarMaxWidth: 320,
    toolbarMinWidth: 300,  //设计器工具按钮栏最小宽度（单位像素）
    formHeader: false,
  }
});

const { form, rules, designerConfig } = toRefs(data);

onMounted(() => {
  const formId = route.query?.formId;
  if (formId != null && formId !== '') {
    getForm(formId).then(res => {
      nextTick(() => {
        // 加载表单json数据
        if (vfDesigner.value) {
          vfDesigner.value.setFormJson(JSON.parse(res.data.formContent));
        }
      });
      form.value = res.data;
    });
  } else {
    nextTick(() => {
      // 加载表单json数据
      if (vfDesigner.value) {
        vfDesigner.value.setFormJson({
          "widgetList": [],
          "formConfig": {
            "modelName": "formData",
            "refName": "vForm",
            "rulesName": "rules",
            "labelWidth": 80,
            "labelPosition": "left",
            "size": "",
            "labelAlign": "label-left-align",
            "cssCode": "",
            "customClass": "",
            "functions": "",
            "layoutType": "PC",
            "onFormCreated": "",
            "onFormMounted": "",
            "onFormDataChange": "",
            "onFormValidate": ""
          }
        });
      }
    });
  }
});

// 保存表单数据
function saveFormJson() {
  if (vfDesigner.value) {
    let formJson = vfDesigner.value.getFormJson();
    form.value.formContent = JSON.stringify(formJson);
    formOpen.value = true;
  }
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["configFormRef"].validate(valid => {
    if (valid) {
      if (form.value.formId != null) {
        updateForm(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          formOpen.value = false;
        });
      } else {
        addForm(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功");
          formOpen.value = false;
        });
      }
      // 关闭当前标签页并返回上个页面
      const obj = { path: "/flowable/form", query: { t: Date.now() } };
      proxy.$tab.closeOpenPage(obj);
    }
  });
}

// 取消按钮
function cancel() {
  formOpen.value = false;
  reset();
}

function reset() {
  form.value = {
    formId: null,
    formName: null,
    formContent: null,
    remark: null
  };
  proxy.resetForm("configFormRef");
}
</script>

<style lang="scss" scoped>
body {
  margin: 0;
  /* 如果页面出现垂直滚动条，则加入此行CSS以消除之 */
}

.el-container.main-container {
  background: #fff;
  margin-left: 0 !important;
}
</style>
