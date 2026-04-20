import { ref, onMounted } from 'vue'
import { productionList } from '@/api/busProduction/productionLine'
import { listPost } from "@/api/material/raw";
import { listSysOptions } from '@/api/statistics/sysUnit'


export function useMaterial() {
  


  // 使用产线
    const unitList = ref([])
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
    unitOptions();
    lineOptions();
    factoryOptions();
  })

  return {
    unitList,
    lineList,
    factoryList,
    unitOptions,
    lineOptions,
    factoryOptions
  }
}