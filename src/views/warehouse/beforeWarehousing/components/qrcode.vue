<template> 
        <!-- 打印二维码 -->
        <!-- <div class="first-text"> -->
  <el-dialog v-model="showDialog" title="打印预览" width="800px">
    <div class="qrcode-content"  ref="printContent">
      <div class="pic">
      <canvas ref="qrcodeCanvas"></canvas>
      </div>
      <!-- <img :src="qrCodeUrl" alt="二维码" style="width: 200px; height: 200px;"> -->
       <div class="main">
        <div class="main-content">
          <div class="label">物料编码：</div>
          <div class="value">{{ detailData.materialCode || '--' }}</div>
        </div>
        <div class="main-content">
          <div class="label">物料名称：</div>
          <div class="value">{{ detailData.materialName || '--' }}</div>
        </div>
        <div class="main-content">
          <div class="label">批次号：</div>
          <div class="value">{{ detailData.batchNo || '--' }}</div>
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
import QRCode from 'qrcode'
const detailData=ref({});
const qrcodeCanvas = ref(null)
// 响应式数据

const showDialog = ref(false)
const printContent = ref(null)
const QR_SIZE = 10// 二维码尺寸 mm (稍微减小以确保居中)

// 打开对话框
const openCode = (row) => {
  console.log('row :>> ', row);
  detailData.value = row;
  showDialog.value = true;
  nextTick(()=>{
    generateQRCode();
  })
}
// 生成二维码
const generateQRCode = async () => {
  if (!qrcodeCanvas.value) return
  
  try {
    // 300dpi 分辨率下，1mm ≈ 11.81像素
    const pixelSize = Math.round(QR_SIZE * 11.81)
    
    await QRCode.toCanvas(qrcodeCanvas.value, detailData.value.batchNo, {
      width: pixelSize,
      height: pixelSize,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
  } catch (error) {
    console.error('二维码生成失败:', error)
    ElMessage.error('二维码生成失败')
  }
}

// 打印功能 - 使用 iframe 方式
const handlePrint = () => {
  if (!qrcodeCanvas.value) return
  // 将 canvas 转换为图片数据
  const qrImageData = qrcodeCanvas.value.toDataURL('image/png')
  
  // 创建隐藏的 iframe
  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '1px'
  iframe.style.height = '1px'
  iframe.style.border = '0'
  iframe.style.visibility = 'hidden'
  document.body.appendChild(iframe)
  
  const iframeDoc = iframe.contentWindow.document
  
  
  iframeDoc.open()
  iframeDoc.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>打印二维码</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        @page {
          size: 101.6mm 76.2mm;
          margin: 0;
          padding: 0;
        }
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        html, body {
          width: 101.6mm;
          height: 76.2mm;
          overflow: hidden;
          margin: 0;
          padding: 0;
        }
        body {
          background: #fff;
          margin: 0;
          padding: 0;
        }
        .print-wrapper {
          width: 101.6mm;
          height: 76.2mm;
          display: flex;
          justify-content: center;
          align-items: center;
          box-sizing: border-box;
          overflow: hidden;
          flex-direction: column;
        }
        .qrcode-img {
          width: 35mm;
          height: 35mm;
          display: block;
        }
        .qrcode-text {
          font-size: 9pt;
          color: #333;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="print-wrapper">
        <img class="qrcode-img" src="${qrImageData}" alt="二维码">
        <div class="qrcode-text">
          <strong>物料编码：</strong>${detailData.value.materialCode || '--'}
          <br>
          <strong>物料名称：</strong>${detailData.value.materialName || '--'}
          <br>
          <strong>批次号：</strong>${detailData.value.batchNo || '--'}
        </div>
      </div>
      <div style="page-break-after: avoid; break-after: avoid;"></div>
      <script>
        (function() {
          // 延迟打印确保样式应用
          setTimeout(function() {
            window.print();
          }, 300);
        })();
      <\/script>
    </body>
    </html>
  `)
  iframeDoc.close()
  
  // 打印完成后清理
  setTimeout(() => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe)
    }
  }, 5000)
}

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
    width: 100%; /* 与二维码同宽 */
    margin: 0 auto;
    .main-content{
      width: 100%;
      display: flex;
      margin-bottom: 8px;
      font-size: 14px;
      line-height: 1.5;
      justify-content: center;
      .label{
        color:#333;
        font-size: 14px;
        font-weight: 600;
      }
      .value{
        color:#333;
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