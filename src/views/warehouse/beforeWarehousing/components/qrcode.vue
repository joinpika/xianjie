<template> 
        <!-- 打印二维码 -->
        <!-- <div class="first-text"> -->
  <el-dialog v-model="showDialog" title="打印预览" width="800px">
    <div class="qrcode-content"  ref="printContent">
      <div class="pic">
      <img src="@/assets/fileImg.png" alt="二维码" >
      </div>
      <!-- <img :src="qrCodeUrl" alt="二维码" style="width: 200px; height: 200px;"> -->
       <div class="main">
        <div class="main-content">
          <span class="label">物料编码：</span>
          <span class="value">{{ detailData.productCode || '--' }}</span>
        </div>
        <div class="main-content">
          <span class="label">物料名称：</span>
          <span class="value">{{ detailData.productName || '--' }}</span>
        </div>
        <div class="main-content">
          <span class="label">批次号：</span>
          <span class="value">{{ detailData.batchNumber || '--' }}</span>
        </div>
       </div>
    </div>
    <template #footer>
       <div class="dialog-footer">
        <el-button @click="handlePrint" class="print-btn">打印</el-button>
       </div>
       </template>
    </el-dialog>
  <!-- </div> -->
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, defineExpose } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listSelectByCategory } from '@/api/statistics/busFinishedProduct'
import { listBusWarehouseTreeFa } from '@/api/statistics/BusWarehouse'
import { listBusWarehouse } from '@/api/statistics/BusWarehouse'
import { addBusInboundMainadd } from '@/api/statistics/BusInboundMain'
import { listBusInboundDetail } from '@/api/statistics/BusInboundDetail'

// Emits
// const emit = defineEmits(['refresh', 'close'])

// Props - 接收父组件传递的数据
const props = defineProps({
  detailData: {
    type: Object,
    default: () => ({})
  }
})

// 响应式数据
const loading = ref(false)
const showLoading = ref(false)
const showDialog = ref(false)
const title = ref('新增待入库')
const disabledFlag = ref(false)
const disabledTable = ref(false)
const formRef = ref(null)
const printContent = ref(null)
const mainList = ref([
  { 
    orderNo: 1
  }
])
// 表单数据
const formData = reactive({
  inventoryType: null,
  aaa: '',
  bbb: '',
  remark: '',
  inboundNo: '',
  id: null
})

// 打开对话框
const openCode = (row) => {
  console.log('row :>> ', row);
  showDialog.value = true
  
  // 重置表单
  formData.inventoryType = null
  formData.aaa = ''
  formData.bbb = ''
  formData.remark = ''
  formData.inboundNo = ''
  formData.id = null
  productList.value = []
  
    if (row) {
      formData.id = row.id
      formData.inboundNo = row.inboundNo
      formData.inventoryType = row.inventoryType
    }
  
}

const handlePrint = () => {
  ElMessage.info('功能开发中')
  const printHtml = printContent.value.innerHTML
  console.log('printHtml :>> ', printHtml);
}
const warehouseOptions = ref([])
const productList = ref([])

// 初始化
onMounted(() => {
  // getWarehouseList()
})

// 暴露方法给父组件
defineExpose({
  openCode
})

</script>

<style scoped lang="scss">


.qrcode-content{
   display: flex;
  flex-direction: column;  /* 垂直排列 */
  align-items: center; 
  margin: 20px 0;
  .pic{
     margin-bottom: 15px;
     img{
      width: 200px; 
      height: 200px;
      overflow: hidden;
    }
  }
  .main{
    width: 200px; /* 与二维码同宽 */
  margin: 0 auto;
    .main-content{
      display: flex;
      margin-bottom: 8px;
      font-size: 14px;
      line-height: 1.5;
      .label{
        width: 70px;
        color:#333;
        font-size: 14px;
        font-weight: 600;
      }
      .value{
        flex: 1;
        color:#333;
        text-align: right;
        padding-right: 10px;
      }
    }
  }
}

  .dialog-footer{
    display: flex;
  justify-content: center;
  align-items: center;

  padding: 10px 0 20px;
  margin-bottom: 20px;
   .print-btn {
  width: 250px;
  height: 40px;
  font-size: 16px;
  color: #fff;
  background-color: #165dff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  }
}
</style>