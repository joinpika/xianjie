<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="物料名称" prop="materialName">
        <el-select v-model="queryParams.materialName" placeholder="请选择物料名称" clearable filterable>
        <el-option v-for="item in itemList" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      </el-form-item>
      <el-form-item label="仓库" prop="warehouseName">
        <el-select v-model="queryParams.warehouseName" placeholder="请选择仓库" clearable filterable>
          <el-option v-for="item in wareList" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 操作按钮栏 -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新增配置</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete">删除</el-button>
      </el-col> -->
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 数据表格 -->
    <el-table v-loading="loading" :data="list" @selection-change="handleSelectionChange">
       <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="序号" type="index" width="50" align="center" />
       <el-table-column label="仓库" align="center" prop="warehouseName" show-overflow-tooltip />
      <el-table-column label="物料编号" align="center" prop="materialCode" show-overflow-tooltip />
      <el-table-column label="物料名称" align="center" prop="materialName" show-overflow-tooltip />
      <el-table-column label="规格型号" align="center" prop="specModel" show-overflow-tooltip />
      <el-table-column label="计量单位" align="center" prop="unit" show-overflow-tooltip />
      <el-table-column label="安全库存" align="center" prop="safetyStock" />
      <el-table-column label="创建者" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ scope.row.createTime }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="150">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改对话框 -->
    <el-dialog :title="title" v-model="open" width="850px" append-to-body @close="cancel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
       
        
        <el-row :gutter="20">
          
          <el-col :span="12">
             <el-form-item label="仓库" prop="warehouseId" >
              <el-tree-select
                v-model="form.warehouseId"
                :disabled="disabledFlag"
                :data="warehouseOptions"
                :props="{
                  label: 'warehouseName',
                  value: 'id',
                  children: 'children',
                }"
                placeholder="请选择仓库"
                style="width: 100%"
                :filterable="true"
                :clearable="true"
                :default-expand-all="true"
                node-key="id"
                value-key="id"
                @change="handleWarehouseSelect"
                :check-strictly="true"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料名称" prop="materialCode">
              <el-select
                v-model="form.materialCode"
                placeholder="请选择物料名称"
                filterable
                clearable
                style="width: 100%"
                :disabled="disabledFlag"
                @change="getSelectByCode"
              >
                <el-option
                  v-for="(item, index) in productNameOptions"
                  :key="index"
                  :label="item.itemName"
                  :value="item.itemCode"
                />
              </el-select>
            </el-form-item>
          </el-col>
         
        
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号" prop="specModel">
              <el-input v-model="form.specModel" placeholder="请输入规格型号" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="form.unit" placeholder="请输入单位" disabled/>
                           <!-- <el-select
                             v-model="form.unit"
                             style="width: 100%"
                             placeholder="请选择单位"
                             :disabled="disabledFlag"
                           >
                             <el-option
                               v-for="item in unitList"
                               :key="item.value"
                               :label="item.label"
                               :value="item.value"
                             />
                           </el-select> -->
                         </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="安全库存" prop="safetyStock">
              <el-input-number v-model="form.safetyStock" :min="1" controls-position="right" style="width: 100%" placeholder="请输入安全库存" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="LowestWare">
import { ref, reactive, toRefs, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
  listWmsMaterialWhSafety,
  getWmsMaterialWhSafety,
  addWmsMaterialWhSafety,
  updateWmsMaterialWhSafety,
  delWmsMaterialWhSafety
} from "@/api/statistics/wmsMaterialWhSafety"
import { listBusWarehouseTreeFa } from '@/api/statistics/BusWarehouse'
import { getMaterialWarningSelect } from "@/api/statistics/busInventory";
import { listSysOptions } from '@/api/statistics/sysUnit'
import { listSelectByCategory } from '@/api/statistics/busFinishedProduct'
import { getByItemCode } from "@/api/statistics/busInventory";
// 表格和表单引用
const ownTableRef = ref(null)
const queryFormRef = ref(null)
const formRef = ref(null)
const productNameOptions = ref([]);
// 状态变量
const loading = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const showSearch = ref(true)
const disabledFlag = ref(false)
const total = ref(0)
const list = ref([])
const title = ref('')
const open = ref(false)
const unitList = ref([])
// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  materialCode: '',
  materialName: '',
  warehouseName: ''
})
const wareList = ref([])
const itemList = ref([])

// 表单数据
const form = reactive({
  id: undefined,
  materialCode: '',
  materialName: '',
  specModel: '',
  unit: '',
  safetyStock: 1,
  warehouseId: undefined,
  warehouseCode: '',
  warehouseName: ''
})
const warehouseOptions = ref([])
// 表单校验规则
const rules = reactive({
  warehouseId: [
    { required: true, message: '请选择仓库', trigger: 'change' }
  ],
  materialCode: [
    { required: true, message: '物料名称不能为空', trigger: 'blur' }
  ],
  materialName: [
    { required: true, message: '物料名称不能为空', trigger: 'change' }
  ],
  // specModel: [
  //   { required: true, message: '规格型号不能为空', trigger: 'blur' }
  // ],
  // unit: [
  //   { required: true, message: '单位不能为空', trigger: 'change' }
  // ],
  safetyStock: [
    { required: true, message: '请输入安全库存', trigger: 'blur' }
  ]
})

// 初始化
onMounted(() => {
  getList()
  getWarehouseTree();
  unitOptions();
})
const unitOptions = () => {
    listSysOptions().then((res) => {
      console.log(res, "计量单位")
      if (res.code === 200) {
        unitList.value = res.data.map((item) => ({
          label: item.unitName,
          value: item.unitName,
        }));
      }
    });
  }

  // 根据产品编码查询详情
const getSelectByCode = async (value) => {
  console.log(value, "物料详情")
  if (!value) {
    form.specModel = ''
    form.unit = ''
    return
  }
  console.log(888888)
  try {
    const res = await getByItemCode(value)
console.log("res222",res)
    if (res.code === 200 && res.data) {
      // row.productNameOptions = res.data
      // row.materialName = res.data[0].productName
      console.log("res222333",res.data.specModel)
      form.specModel = res.data.specModel || ''
      form.unit = res.data.unit || ''
    }
  } catch (error) {
    ElMessage.error('获取产品详情失败')
  }
}

const handleWarehouseSelect = (data) => {
  const warehouseId = data;
  console.log("仓库id :>> ", warehouseId);
  // formData.locationId = null;
  form.materialCode = null;
     form.specModel = ''
    form.unit = ''
  // row.warehouseId = selectedNode.id
  productNameOptions.value = [];
  // productList.value = [];
  // locationOptions.value = [];
  if (!warehouseId) return;
  // getLocationByProduct(warehouseId);
  // 查询物料名称
  const param = { warehouseId };
  getMaterialWarningSelect(param).then(res => {
    if (res.code === 200) {
      productNameOptions.value = res.data || [];
    }
  }).catch(error => {
    ElMessage.error("获取物料列表失败");
  });
};
// 获取仓库列表（树形结构）
const getWarehouseTree = async () => {
  try {
    const response = await listBusWarehouseTreeFa()
    if (response.code === 200) {
      warehouseOptions.value = handleTree(response.data, 'id')
    }
  } catch (error) {
    ElMessage.error('获取仓库列表失败')
  }
}

// 树形数据处理函数（如果全局没有，需要实现）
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
/** 查询列表 */
const getList = async () => {
  loading.value = true

  try {
    const response = await listWmsMaterialWhSafety(queryParams)
    list.value = response.rows || []
    itemList.value = response.rows.map(item => ({ label: item.materialName, value: item.materialName }))
    .filter((item, index, self) => 
    index === self.findIndex(t => t.value === item.value)
  );
    wareList.value = response.rows.map(item => ({ label: item.warehouseName, value: item.warehouseName }))
    .filter((item, index, self) => 
    index === self.findIndex(t => t.value === item.value)
  );
    total.value = response.total || 0
  } catch (error) {
    console.error('获取列表失败:', error)
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

// 取消按钮
const cancel = () => {
  open.value = false
  reset()
}

// 表单重置
const reset = () => {
  form.id = undefined
  form.materialCode = ''
  form.materialName = ''
  form.specModel = ''
  form.unit = ''
  form.safetyStock = 1
  form.warehouseId = undefined
  form.warehouseCode = ''
  form.warehouseName = ''

  // 重置表单验证
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  if (queryFormRef.value) {
    queryFormRef.value.resetFields()
  }
  handleQuery()
}

// 多选框选中数据
const handleSelectionChange = (selection) => { 
  ids.value = selection.map(item => item.id)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset()
  open.value = true
  title.value = '新增最低库存配置'
  disabledFlag.value = false
}

/** 修改按钮操作 */
const handleUpdate = async (row) => {
  reset()
  const id = row.id || ids.value[0]
  try {
    const response = await getWmsMaterialWhSafety(id)
    console.log("修改", response.data)
    Object.assign(form, response.data)
    open.value = true
    title.value = '修改安全库存预警配置'
    disabledFlag.value = true
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

/** 提交按钮 */
const submitForm = async () => {
  if (!formRef.value) return

  if(form.safetyStock < 1){
    return ElMessage.error('安全库存必须大于等于1')
  }

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.id != undefined) {
          await updateWmsMaterialWhSafety(form)
          ElMessage.success('修改成功')
        } else {
          await addWmsMaterialWhSafety(form)
          ElMessage.success('新增成功')
        }
        open.value = false
        getList()
      } catch (error) {
        console.error('提交失败:', error)
        ElMessage.error('操作失败')
      }
    }
  })
}

/** 删除按钮操作 */
const handleDelete = (row) => {
  const deleteIds = row.id ? [row.id] : ids.value
  
  ElMessageBox.confirm('是否确认删除选中的数据项？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await delWmsMaterialWhSafety(deleteIds)
      ElMessage.success('删除成功')
      getList()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

</script>

<style scoped>
/* 样式可以根据需要添加 */
</style>