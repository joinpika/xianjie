import request from '@/utils/request'

/**
 * 销售合同 API 模块
 *
 * **后端**：`ruoyi-wms` → `com.ruoyi.wms.controller.WmsSalesContractController`，前缀 `/wms/salesContract`。
 * **网关**：由 `@/utils/request` 拼接环境基地址。
 *
 * **典型调用**
 * | 场景 | 调用方 |
 * |------|--------|
 * | 合同列表/弹窗 CRUD | `views/sales/contract/index.vue` |
 * | 按客户拉「正常」合同下拉 | `views/sales/delivery/index.vue` → `listSalesContract` |
 *
 * **响应约定**：列表 `{ rows, total }`；详情 `{ data }`；写操作 `{ code, msg }`（以 `request.js` 为准）。
 *
 * **对账区间**：保存由 `WmsSalesContractServiceImpl#applyReconciliationPeriod` 写入 `reconPeriodStart`/`reconPeriodEnd`/`reconCycle`；前端 `reconIntervalHint` 仅为预览，审查需与后端「合同日 + N 月 − 1 天」公式一致。
 *
 * **写入**：提交前可删除仅展示字段（如 `contractDetailSummary`、`customerName`）；明细需带 `lineNo` 或由后台重算策略与页面一致。
 */

/**
 * 分页查询销售合同。
 *
 * @param {Object} query `pageNum`、`pageSize`、`contractName`、`contractNo`、`customerName` 等；创建时间常用 `params.beginCreateTime`/`params.endCreateTime`
 * @returns {Promise} GET `/wms/salesContract/list`
 */
export function listSalesContract(query) {
  return request({ url: '/wms/salesContract/list', method: 'get', params: query })
}

/**
 * 合同详情：主表 + `detailList`；可能含 `vehicleList`（车型镜像，兼容历史接口）。
 *
 * @param {number|string} id 合同主键
 * @returns {Promise} GET `/wms/salesContract/{id}`
 */
export function getSalesContract(id) {
  return request({ url: '/wms/salesContract/' + id, method: 'get' })
}

/**
 * 新增合同。合同号可空，后台生成 `HT` + 日期 + 序号。
 *
 * @param {Object} data 主表 + `detailList`
 * @returns {Promise} POST `/wms/salesContract`
 */
export function addSalesContract(data) {
  return request({ url: '/wms/salesContract', method: 'post', data })
}

/**
 * 修改合同。明细全量替换；须含 `id`。
 *
 * @param {Object} data 主表 + 完整 `detailList`
 * @returns {Promise} PUT `/wms/salesContract`
 */
export function updateSalesContract(data) {
  return request({ url: '/wms/salesContract', method: 'put', data: data })
}

/**
 * 删除合同（支持批量）。
 *
 * @param {number|string} ids 路径参数
 * @returns {Promise} DELETE `/wms/salesContract/{ids}`
 */
export function delSalesContract(ids) {
  return request({ url: '/wms/salesContract/' + ids, method: 'delete' })
}

/**
 * 导出合同列表。POST + params，与列表同条件、不分页。
 *
 * @param {Object} query 与 `listSalesContract` 一致
 * @returns {Promise} POST `/wms/salesContract/export`
 */
export function exportSalesContract(query) {
  return request({ url: '/wms/salesContract/export', method: 'post', params: query })
}
