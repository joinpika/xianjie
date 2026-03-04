import { ref, onMounted } from 'vue'
import { productionList } from '@/api/busProduction/productionLine'
import { listPost } from "@/api/material/raw";

export function useMaterial() {
  const unitList = ref([
    { value: "件", label: "件" },
    { value: "套", label: "套" },
    { value: "个", label: "个" },
    { value: "台", label: "台" },
    { value: "千克", label: "千克" },
    { value: "吨", label: "吨" },
    { value: "米", label: "米" },
    { value: "平方米", label: "平方米" },
    { value: "立方米", label: "立方米" },
  ])

  // 使用产线
  const lineList = ref([])
  // 厂商
  const factoryList = ref([])

  const lineOptions = () => {
    productionList().then((res) => {
      console.log(res, "产线")
      if (res.code === 200) {
        lineList.value = res.rows.map((item) => ({
          label: item.lineName,
          value: item.id,
        }));
      }
    });
  }

  const factoryOptions = () => {
    listPost().then((res) => {
      if (res.code === 200) {
        factoryList.value = res.rows.map((item) => ({
          label: item.factoryName,
          value: item.id,
        }));
      }
    });
  }

  onMounted(() => {
    lineOptions();
    factoryOptions();
  })

  return {
    unitList,
    lineList,
    factoryList,
    lineOptions,
    factoryOptions
  }
}