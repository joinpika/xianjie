<!-- api 结算明细列表 -->
<template>
  <div class="first-text">
    <el-table :data="productList" style="width: 100%; margin-top:10px;"
      :header-cell-style="{ backgroundColor: '#f5f7fa' }">
      <el-table-column prop="warehouseId" label="仓库信息" align="center" min-width="180">
        <template #default="scope">
          <!-- <el-tree-select v-model="scope.row.warehouseId" :data="warehouseOptions"
            :props="{ label: 'warehouseName', value: 'id', children: 'children' }" placeholder="请选择仓库名称"
            :disabled="mode || disabledFlag" style="width: 100%;"
            @node-click="(data) => handleWarehouseSelect(data, scope.row)" :filterable="true" :clearable="true"
            :default-expand-all="true" /> -->
            <span>{{ scope.row.warehouseName }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="locationId" label="库位" align="center" min-width="150">
        <template #default="scope">
          <span>{{ scope.row.locationName }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="inventoryType" label="物料分类" align="center" min-width="150">
        <template #default="scope">
          <span>{{ dict.type.material_type.find(val => val.value == scope.row.inventoryType)?.label || '--' }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="itemCode" label="物料编码" align="center" min-width="150">
        <template #default="scope">
          <!-- <el-select v-model="scope.row.itemCode" placeholder="请选择物料编码" clearable filterable
            @change="getSelectByCode(scope.row)" :disabled="mode || disabledFlag" style="width: 100%;">
            <el-option v-for="item in scope.row.productCodeOptions" :key="item.productCode" :label="item.productCode"
              :value="item.productCode" />
          </el-select> -->
          <span>{{ scope.row.itemCode }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="itemName" label="物料名称" align="center" min-width="150">
        <template #default="scope">
          <span>{{ scope.row.itemName }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="specification" label="规格型号" align="center" min-width="150">
        <template #default="scope">
          <span>{{ scope.row.specification }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="quantity" label="入库数量" align="center" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.quantity }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="unit" label="单位" align="center" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.unit }}</span>
        </template>
      </el-table-column>


      <el-table-column prop="batchNo" label="批次号" align="center" min-width="150" v-if="disabledFlag">
        <template #default="scope">
          <span>{{ scope.row.batchNo }}</span>
        </template>
      </el-table-column>

      <!-- <el-table-column label="操作" min-width="80" fixed="right" align="center" v-if="!disabledFlag">
        <template #default="scope">
          <el-button type="danger" link size="small" :disabled="mode || disabledFlag"
            @click="handleDeleteForm(scope.$index)">
            删除
          </el-button>
        </template>
      </el-table-column> -->
    </el-table>

    <div class="first-text" style="margin-top: 10px;">
      <!-- <el-button type="primary" size="small" :icon="Plus" :disabled="mode || disabledFlag" plain @click="onAdd"> -->
      <el-button type="primary" size="small" :icon="Plus" plain @click="onAdd" v-if="!disabledFlag">
        新增一项
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { listBusWarehouseTreeFa } from '@/api/statistics/BusWarehouse'
import { listBusWarehouseLocation } from '@/api/statistics/BusWarehouseLocation'
import { listSelectByCategory } from '@/api/statistics/busFinishedProduct'

const { proxy } = getCurrentInstance()
const { sys_outbound_type } = proxy.useDict("sys_outbound_type")
const { material_type } = proxy.useDict("material_type")
const dict = reactive({
  type: {
    sys_outbound_type: sys_outbound_type,
    material_type: material_type
  }
})
// Props
const props = defineProps({
  categoryId: {
    type: [Number, String],
    default: null
  },
  disabledFlag: {
    type: Boolean,
    default: false
  }
})

console.log(props.disabledFlag)
console.log(props.categoryId)

// Emits
const emit = defineEmits(['update:productList', 'change'])

// 响应式数据
const warehouseOptions = ref([])
const mode = ref(false)
const productList = ref([])

// 不需要了

// 获取仓库列表（树形结构）
const getWarehouseList = async () => {
  try {
    const response = await listBusWarehouseTreeFa()
    if (response.code === 200) {
      warehouseOptions.value = handleTree(response.data, 'id')
      console.log('仓库选项:', warehouseOptions.value)
    }
  } catch (error) {
    ElMessage.error('获取仓库列表失败')
  }
}

// 根据分类查询产品列表
const getSelectByCategory = async (row) => {
  if (props.categoryId === null || props.categoryId === undefined) return;
  try {
    const res = await listSelectByCategory({ categoryId: props.categoryId })
    console.log('产品选项:', res.data)
    if (res.code === 200 && row) {
      row.productCodeOptions = res.data || []
    }
  } catch (error) {
    ElMessage.error('获取产品列表失败')
  }
}

// 根据产品编码查询详情
const getSelectByCode = async (row) => {
  if (!row.itemCode) {
    row.itemName = ''
    row.specification = ''
    return
  }

  try {
    const res = await listSelectByCategory({
      productCode: row.itemCode,
      categoryId: props.categoryId
    })

    if (res.code === 200 && res.data && res.data.length > 0) {
      row.productNameOptions = res.data
      row.itemName = res.data[0].productName
      row.quantity = 0
      row.specification = res.data[0].specification
      row.unit = res.data[0].unit
    }
  } catch (error) {
    ElMessage.error('获取产品详情失败')
  }
}

// 根据仓库获取库位列表
const getLocationByProduct = async (row) => {
  if (!row.warehouseId) {
    row.locationId = ''
    row.locationOptions = []
    return
  }

  try {
    const res = await listBusWarehouseLocation({ warehouseId: row.warehouseId })
    if (res.code === 200) {
      row.locationOptions = res.rows || []
    }
  } catch (error) {
    ElMessage.error('获取库位列表失败')
  }

  // 重新获取产品列表
  await getSelectByCategory(row)
}

// 仓库选择处理
const handleWarehouseSelect = (selectedNode, row) => {
  row.warehouseId = selectedNode.id
  getLocationByProduct(row)
}

// 新增一行
const onAdd = () => {
  if (props.categoryId === null || props.categoryId === undefined) {
    ElMessage.warning('请先选择物料分类')
    return
  }

  const newRow = reactive({
    warehouseId: null,
    locationId: '',
    itemCode: '',
    itemName: '',
    quantity: 0,
    specification: '',
    unit: '',
    locationOptions: [],
    productCodeOptions: [],
    productNameOptions: []
  })

  productList.value.push(newRow)

  // 为新行加载产品列表
  getSelectByCategory(newRow)

  // 触发变更事件
  emit('update:productList', productList.value)
  emit('change', productList.value)
}

// 删除行
const handleDeleteForm = (index) => {
  if (productList.value.length > 1) {
    productList.value.splice(index, 1)
    // 触发变更事件
    emit('update:productList', productList.value)
    emit('change', productList.value)
  } else {
    ElMessage.warning('至少保留一行数据')
  }
}

// 初始化数据（用于修改回显）
const initData = (list, viewMode = false) => {
  console.log('初始化数据:', list)

  if (!list || list.length === 0) {
    productList.value = []
    return
  }

  mode.value = viewMode

  productList.value = list.map((item, index) => {
    // 使用 JSON 序列化确保每行都是独立的对象
    const baseData = JSON.parse(JSON.stringify(item))
    const row = reactive({
      ...baseData,
      specification: item.spec || item.specification,
      quantity: item.quantity || 0,
      locationOptions: [],
      productCodeOptions: [],
      productNameOptions: []
    })

    // 异步加载联动数据
    // getLocationByProduct(row)
    // getSelectByCategory(row)

    return row
  })
}

// 树形数据处理函数
const handleTree = (data, idField = 'id', parentIdField = 'parentId', childrenField = 'children') => {
  const tree = []
  const map = {}

  data.forEach(item => {
    map[item[idField]] = { ...item }
  })

  data.forEach(item => {
    const parent = map[item[parentIdField]]
    if (parent) {
      if (!parent[childrenField]) {
        parent[childrenField] = []
      }
      parent[childrenField].push(map[item[idField]])
    } else {
      tree.push(map[item[idField]])
    }
  })

  return tree
}

// 监听分类ID变化
watch(() => props.categoryId, (newVal) => {
  if (newVal) {
    // 清空现有列表
    productList.value = []
  }
})

// 初始化
onMounted(() => {
  getWarehouseList()
})

// 暴露方法给父组件
defineExpose({
  initData,
  productList
})
</script>



<style scoped>
.first-text {
  margin: 5px 0;
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__inner) {
  text-align: center;
}

:deep(.el-select) {
  width: 100%;
}
</style>