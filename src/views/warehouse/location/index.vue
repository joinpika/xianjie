<template>
  <div class="container">
    <div class="wrap-content">
      <!-- 搜索区域 -->
      <div class="search-box">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="仓库名称">
            <el-select v-model="searchForm.warehouseId" placeholder="请选择仓库名称" filterable clearable>
              <el-option v-for="item in warehouseOptions" :key="item.id" :label="item.warehouseName" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="库位名称">
            <el-select v-model="searchForm.id" placeholder="请选择库位名称" filterable clearable>
              <el-option v-for="item in locationOptions" :key="item.id" :label="item.locationName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="search-btns">
          <el-button type="primary" icon="Search" @click="getList">搜索</el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </div>
      </div>
      <div class="box-line"></div>
      <!-- 操作按钮区域 -->
      <div class="operation-btns">
        <el-button type="primary" icon="Plus" @click="handleDialog('add')">新增</el-button>
      </div>

      <!-- 列表相关 -->
      <el-row :gutter="20">
        <el-col>
          <div>
            <el-table v-loading="loading" :data="tableData" style="width: 100%"
              :header-cell-style="{ backgroundColor: 'var(--app-fill-light)' }" height="550px">
              <el-table-column type="index" align="center" label="序号" width="50" />
              <!-- <el-table-column prop="qrCode" label="二维码" min-width="140" align="center">
                <template #default="scope">
                  <img @click="showImg(scope.row.qrCode)" :src="scope.row.qrCode" alt="二维码" style="width: 100px; height: 100px;cursor: pointer;" />
                </template>
              </el-table-column> -->
              <el-table-column prop="warehouseName" label="仓库名称" align="center" :show-overflow-tooltip="true" />
              <el-table-column prop="locationName" label="库位名称" align="center" />
              <el-table-column prop="remark" label="备注" align="center" min-width="90" />
              <el-table-column prop="createBy" label="创建者" align="center" />
              <el-table-column prop="createTime" label="创建时间" align="center" width="160" />
              <el-table-column label="操作" width="180" fixed="right" align="center">
                <template #default="scope">
                  <el-button size="small" type="primary" link @click="handlePrint(scope.row)">打印二维码</el-button>
                  <el-button size="small" type="primary" link @click="handleDialog('view', scope.row)">查看</el-button>
                  <el-button size="small" type="primary" link @click="handleDialog('edit', scope.row)">修改</el-button>
                  <el-button size="small" type="danger" link @click="handleDelete(scope.row)"
                    class="button-del">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <pagination :total="total" v-model:page="searchForm.pageNum" v-model:limit="searchForm.pageSize"
              @pagination="getList" />
          </div>
        </el-col>
      </el-row>
    </div>
    <!-- (新增/修改/查看)弹窗 -->
    <add-edit ref="rawDialog" @getList="getList" />
    <qrcode ref="qrcodeRef" @close="handleCloseDetail" />
    <el-image-viewer  v-if="showPreview" :zoom-rate="1.2" :max-scale="7" :min-scale="0.2" :z-index="999999" 
      :url-list="[imgUrl]"  show-progress  @close="showPreview = false" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import addEdit from "./components/addEdit.vue"
import { listBusWarehouseTreeFa } from "@/api/statistics/BusWarehouse"
import { listBusWarehouseLocation, delBusWarehouseLocation, listGetLocationList } from "@/api/statistics/BusWarehouseLocation"
import { listWarehouseList } from "@/api/statistics/BusWarehouse"
import qrcode from "./components/qrcode.vue"
const loading = ref(true)
const searchForm = reactive({
  warehouseId: "",
  id: "",
  pageSize: 10,
  pageNum: 1,
})
const addFlag = ref(true)
const deptOptions = ref([])
const threeData = ref("")
const total = ref(0)
const tableData = ref([])
const open = ref(false)
const titleOpen = ref("新增产品档案分类")
const formOpenData = reactive({
  postName: "",
})
const warehouseOptions = ref([])
const locationOptions = ref([])
const rawDialog = ref()
const qrcodeRef = ref()

const defaultProps = {
  children: "children",
  label: "warehouseName",
}
const imgUrl=ref("");
const showPreview = ref(false);
onMounted(() => {
  getList()
  getLocationList()
  getWarehouseList()
})

const showImg=(url)=>{
  imgUrl.value=url;
  showPreview.value=true;
}
const handlePrint = (row) => {
  if (qrcodeRef.value) {
    qrcodeRef.value.openCode(row)
  }
}

const getWarehouseList = () => {
  listWarehouseList().then(res => {
    if (res.code === 200) {
      warehouseOptions.value = res.data
    }
  })
}

const getLocationList = () => {
  listGetLocationList().then(res => {
    if (res.code === 200) {
      locationOptions.value = res.data
    }
  })
}

const getList = () => {
  loading.value = true
  const param = {
    ...searchForm
  }
  listBusWarehouseLocation(param).then((res) => {
    if (res.code === 200) {
      tableData.value = res.rows
      total.value = res.total
      getLocationList()
      // getWarehouseList()
      setTimeout(() => {
        loading.value = false
      }, 200)
    }
  })
}

const handleReset = () => {
  Object.assign(searchForm, {
    warehouseId: "",
    id: "",
    pageSize: 10,
    pageNum: 1,
  })
  getList()
}

const handleDialog = (type, row = null) => {
  console.log('handleDialog :>> ')
  if (rawDialog.value) {
    rawDialog.value.openDialog(type, row)
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm("确定要删除该库位吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    delBusWarehouseLocation(row.id).then((res) => {
      if (res.code === 200) {
        ElMessage.success("删除成功")
        getList()
      }
    })
  }).catch(() => {
    ElMessage.info("已取消删除")
  })
}
</script>

<style lang='scss' scoped>
@use "@/styles/material.scss";
</style>
