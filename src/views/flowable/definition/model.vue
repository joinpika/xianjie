<template>
  <div>
    <bpmn-model
      v-if="dataExit"
      :xml="xml"
      :is-view="false"
      @save="save"
      @showXML="showXML"
    />
    <!--在线查看xml-->
    <el-drawer 
      :title="xmlTitle" 
      :modal="false" 
      direction="rtl" 
      v-model="xmlOpen" 
      size="60%"
    >
      <!-- 设置对话框内容高度 -->
      <el-scrollbar>
        <pre v-highlight="xmlData"><code class="xml"></code></pre>
      </el-scrollbar>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { readXml, roleList, saveXml, userList, expList } from "@/api/flowable/definition"
import BpmnModel from '@/components/Process'
import vkBeautify from 'vkbeautify'
import hljs from 'highlight.js'
import 'highlight.js/styles/atelier-savanna-dark.css'
import useModal from '@/hooks/useModal' // 假设你有这个hook
import useTabs from '@/hooks/useTabs'   // 假设你有这个hook

// 路由
const route = useRoute()
const router = useRouter()

// 模态框和标签页工具
const { msgSuccess } = useModal()
const { closeOpenPage } = useTabs()

// 响应式数据
const xml = ref("")
const modeler = ref("")
const dataExit = ref(false)
const xmlOpen = ref(false)
const xmlTitle = ref('')
const xmlData = ref('')

// 模型存储
const modelerStore = reactive({
  userList: [],
  roleList: [],
  expList: []
})

// 自定义指令
const vHighlight = {
  mounted(el, binding) {
    const targets = el.querySelectorAll('code')
    targets.forEach(target => {
      if (typeof binding.value === 'string') {
        target.textContent = binding.value
      }
      hljs.highlightElement(target)
    })
  },
  updated(el, binding) {
    const targets = el.querySelectorAll('code')
    targets.forEach(target => {
      if (typeof binding.value === 'string') {
        target.textContent = binding.value
        hljs.highlightElement(target)
      }
    })
  }
}

// 初始化
onMounted(() => {
  const deployId = route.query?.deployId
  // 查询流程xml
  if (deployId) {
    getXmlData(deployId)
  }
  getDataList()
})

/** xml 文件 */
const getXmlData = async (deployId) => {
  try {
    // 发送请求，获取xml
    const res = await readXml(deployId)
    xml.value = res.data
    modeler.value = res.data
  } catch (error) {
    console.error('获取XML失败:', error)
  }
}

/** 保存xml */
const save = async (data) => {
  try {
    const params = {
      name: data.process.name,
      category: data.process.category,
      xml: data.xml
    }
    const res = await saveXml(params)
    msgSuccess(res.msg)
    // 关闭当前标签页并返回上个页面
    const obj = { path: "/flowable/definition", query: { t: Date.now() } }
    closeOpenPage(obj)
  } catch (error) {
    console.error('保存失败:', error)
  }
}

/** 指定流程办理人员列表 */
const getDataList = async () => {
  try {
    const [userRes, roleRes, expRes] = await Promise.all([
      userList(),
      roleList(),
      expList()
    ])
    
    modelerStore.userList = userRes.data
    modelerStore.roleList = roleRes.data
    modelerStore.expList = expRes.data
    dataExit.value = true
  } catch (error) {
    console.error('获取数据列表失败:', error)
  }
}

/** 展示xml */
const showXML = (xmlDataParam) => {
  xmlTitle.value = 'xml查看'
  xmlOpen.value = true
  xmlData.value = vkBeautify.xml(xmlDataParam)
}
</script>

<style lang="scss" scoped>
.content-box {
  line-height: 10px;
}

// 修改对话框高度
.showAll_dialog {
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  
  :deep(.el-dialog) {
    margin: 0 auto !important;
    height: 80%;
    overflow: hidden;
    background-color: #ffffff;
    
    .el-dialog__body {
      position: absolute;
      left: 0;
      top: 54px;
      bottom: 0;
      right: 0;
      z-index: 1;
      overflow: hidden;
      overflow-y: auto;
      // 下边设置字体，我的需求是黑底白字
      color: #ffffff;
      padding: 0 15px;
    }
  }
}
</style>