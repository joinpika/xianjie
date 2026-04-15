import request from '@/utils/request'

/**
 * 发货管理 API 模块
 *
 * **后端**：`ruoyi-wms` → `com.ruoyi.wms.controller.WmsDeliveryNoticeController`、`WmsDeliveryNoticeServiceImpl`，前缀 `/wms/deliveryNotice`。
 * **网关**：`@/utils/request` 统一拼接。
 *
 * **典型调用**
 * | 场景 | 调用方 |
 * |------|--------|
 * | 发货列表/弹窗 | `views/sales/delivery/index.vue` |
 * | 保存前校验允许发货 | 同页 → `@/api/wms/customer` 的 `checkAllowShip`（与后台 `assertCustomerAllowShip` 双保险） |
 * | 退货批次下拉 | `views/sales/return/index.vue` → `listDeliveryBatchNos` |
 *
 * **响应约定**：列表 `{ rows, total }`；`batchNos` 一般为 `{ data: string[] }`；写操作标准 Ajax（以 `request.js` 为准）。
 *
 * **业务审查**
 * - 正常单（`docStatus === '0'`）：建议保存前调 `checkAllowShip(customerId)`。
 * - 明细：`packageCount`×`piecesPerPackage` → 片数 `quantity`；填写 `availableStock` 时后台校验不超发。
 * - `deliveryNo`（FH）、`batchNo`（BH）可空由后台生成。
 */

/**
 * 分页查询发货管理。
 *
 * @param {Object} query `pageNum`、`pageSize`、`batchNo`、`customerId` 等；日期常用 `params.beginTime`/`params.endTime`
 * @returns {Promise} GET `/wms/deliveryNotice/list`
 */
export function listDeliveryNotice(query) {
  return request({ url: '/wms/deliveryNotice/list', method: 'get', params: query })
}

/**
 * 发货单详情（含 `detailList`）。
 *
 * @param {number|string} id 主键
 * @returns {Promise} GET `/wms/deliveryNotice/{id}`
 */
export function getDeliveryNotice(id) {
  return request({ url: '/wms/deliveryNotice/' + id, method: 'get' })
}

/**
 * 新增发货单。
 *
 * @param {Object} data 主表 + `detailList`
 * @returns {Promise} POST `/wms/deliveryNotice`
 */
export function addDeliveryNotice(data) {
  return request({ url: '/wms/deliveryNotice', method: 'post', data })
}

/**
 * 修改发货单。宜从 payload 去掉只读汇总 `totalQtyPieces`（由后台重算）。
 *
 * @param {Object} data 须含 `id`
 * @returns {Promise} PUT `/wms/deliveryNotice`
 */
export function updateDeliveryNotice(data) {
  return request({ url: '/wms/deliveryNotice', method: 'put', data: data })
}

/**
 * 删除发货单（支持批量）。
 *
 * @param {number|string} ids 路径参数
 * @returns {Promise} DELETE `/wms/deliveryNotice/{ids}`
 */
export function delDeliveryNotice(ids) {
  return request({ url: '/wms/deliveryNotice/' + ids, method: 'delete' })
}

/**
 * 导出发货列表。POST + params，与列表同条件、不分页。
 *
 * @param {Object} query 与 `listDeliveryNotice` 一致
 * @returns {Promise} POST `/wms/deliveryNotice/export`
 */
export function exportDeliveryNotice(query) {
  return request({ url: '/wms/deliveryNotice/export', method: 'post', params: query })
}

/**
 * 某客户历史发货单上的**批次号**去重列表，供退货下拉或手输后调用 `getReturnBatchTrace`。
 *
 * @param {number|string} customerId 客户主键
 * @returns {Promise} GET `/wms/deliveryNotice/batchNos?customerId=` → `data` 为 `string[]`
 */
export function listDeliveryBatchNos(customerId) {
  return request({ url: '/wms/deliveryNotice/batchNos', method: 'get', params: { customerId } })
}
