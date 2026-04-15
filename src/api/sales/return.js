import request from '@/utils/request'

/**
 * 销售退货 API 模块
 *
 * **后端**：`ruoyi-wms` → `com.ruoyi.wms.controller.WmsSalesReturnController`、`WmsSalesReturnServiceImpl`，前缀 `/wms/salesReturn`。
 * **网关**：`@/utils/request` 拼接环境基地址。
 *
 * **典型调用**
 * | 场景 | 调用方 |
 * |------|--------|
 * | 退货列表/弹窗 | `views/sales/return/index.vue` |
 * | 批次追溯文案 | 同页 → `getReturnBatchTrace`（与保存时 `validateBatchReturn` 应对齐） |
 * | 客户/批次下拉 | `customerSelect`（wms）、`listDeliveryBatchNos`（本目录 delivery.js） |
 *
 * **响应约定**：列表 `{ rows, total }`；`batchTrace` 的 `data` 含 `shipped`/`returned`/`remain`（片）；写操作标准 Ajax。
 *
 * **批次逻辑**：已发 − 已退 = 可退上限；编辑传 `excludeId` 排除本单已退量。提交前可删列表汇总字段 `returnQtySummary`。
 */

/**
 * 分页查询销售退货单。
 *
 * @param {Object} query `pageNum`、`pageSize`、`customerId`、`batchNo` 等；日期常用 `params.beginTime`/`params.endTime`
 * @returns {Promise} GET `/wms/salesReturn/list`
 */
export function listSalesReturn(query) {
  return request({ url: '/wms/salesReturn/list', method: 'get', params: query })
}

/**
 * 退货单详情（含 `detailList`）。
 *
 * @param {number|string} id 主键
 * @returns {Promise} GET `/wms/salesReturn/{id}`
 */
export function getSalesReturn(id) {
  return request({ url: '/wms/salesReturn/' + id, method: 'get' })
}

/**
 * 新增退货单。退货单号可空，后台 `TH` 日流水；须带 `batchNo`（与页面必填一致）。
 *
 * @param {Object} data 主表 + `detailList`
 * @returns {Promise} POST `/wms/salesReturn`
 */
export function addSalesReturn(data) {
  return request({ url: '/wms/salesReturn', method: 'post', data })
}

/**
 * 修改退货单。须含 `id`；宜删除 `returnQtySummary` 再提交。
 *
 * @param {Object} data 主表 + 完整 `detailList`
 * @returns {Promise} PUT `/wms/salesReturn`
 */
export function updateSalesReturn(data) {
  return request({ url: '/wms/salesReturn', method: 'put', data: data })
}

/**
 * 删除退货单（支持批量）。
 *
 * @param {number|string} ids 路径参数
 * @returns {Promise} DELETE `/wms/salesReturn/{ids}`
 */
export function delSalesReturn(ids) {
  return request({ url: '/wms/salesReturn/' + ids, method: 'delete' })
}

/**
 * 导出退货列表。POST + params，与列表同条件、不分页。
 *
 * @param {Object} query 与 `listSalesReturn` 一致
 * @returns {Promise} POST `/wms/salesReturn/export`
 */
export function exportSalesReturn(query) {
  return request({ url: '/wms/salesReturn/export', method: 'post', params: query })
}

/**
 * 按批次统计已发/已退/剩余可退（**片**），供弹窗「批次追溯」展示。
 *
 * @param {string} batchNo 发货批次号，与发货单 `batchNo` 一致
 * @param {number|undefined} [excludeId] 编辑当前退货单时传入其 `id`，统计已退时排除本单
 * @returns {Promise} GET `/wms/salesReturn/batchTrace` → `data`: `{ shipped, returned, remain }`
 */
export function getReturnBatchTrace(batchNo, excludeId) {
  return request({
    url: '/wms/salesReturn/batchTrace',
    method: 'get',
    params: { batchNo, excludeId }
  })
}
