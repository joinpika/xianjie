<template>
  <div>
    <el-button type="primary" @click="openPrintDialog">打印二维码</el-button>
    
    <!-- 打印预览对话框 -->
    <el-dialog v-model="dialogVisible" title="二维码打印预览" width="60vw" :close-on-click-modal="false">
      <div class="print-container">
        <div class="qrcode-wrapper">
          <canvas ref="qrcodeCanvas"></canvas>
        </div>
        <div class="qrcode-data">
          <span class="label">数据：</span>
          <span class="value">{{ state.printData }}</span>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handlePrint">打印</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue'
import QRCode from 'qrcode'
import { ElMessage } from 'element-plus'

const dialogVisible = ref(false)
const qrcodeCanvas = ref(null)

const state = reactive({
  printData: '123456789',
})

const QR_SIZE = 35 // 二维码尺寸 mm (稍微减小以确保居中)

// 打开打印对话框并生成二维码
const openPrintDialog = async () => {
  dialogVisible.value = true
  await nextTick()
  generateQRCode()
}

// 生成二维码
const generateQRCode = async () => {
  if (!qrcodeCanvas.value) return
  
  try {
    // 300dpi 分辨率下，1mm ≈ 11.81像素
    const pixelSize = Math.round(QR_SIZE * 11.81)
    
    await QRCode.toCanvas(qrcodeCanvas.value, state.printData, {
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
          <strong>数据：</strong>${state.printData}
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

// 设置打印数据（供父组件调用）
const setPrintData = (data) => {
  state.printData = data
}

defineExpose({
  setPrintData,
  openPrintDialog
})
</script>

<style scoped lang="scss">
.print-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  
  .qrcode-wrapper {
    margin-bottom: 10px;
    
    canvas {
      display: block;
    }
  }
  
  .qrcode-data {
    font-size: 12px;
    color: #333;
    
    .label {
      font-weight: 600;
      color: #666;
      font-size: 20px;
    }
    
    .value {
      color: #000;
      font-weight: 500;
      font-size: 20px;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 10px;
}
</style>
