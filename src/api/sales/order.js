import request from '@/utils/request'

/**
 * 销售订单 API 模块
 *
 * **后端**：`ruoyi-wms` → `com.ruoyi.wms.controller.WmsSalesOrderController`，统一前缀 `/wms/salesOrder`。
 * **网关**：完整 URL 由 `@/utils/request` 与 `VITE_APP_BASE_API` 等拼接，审查时对照网关/Nacos。
 *
 * **典型调用**
 * | 场景 | 调用方 |
 * |------|--------|
 * | 列表、分页、筛选 | `views/sales/order/index.vue` → `listSalesOrder`、`handleQuery` |
 * | 弹窗加载、保存 | `getSalesOrder`、`addSalesOrder`、`updateSalesOrder`、`delSalesOrder` |
 * | 导出 | 页面 `download('/wms/salesOrder/export', …)` 或本模块 `exportSalesOrder` |
 *
 * **响应约定**（与若依 `request` 拦截器一致，以项目 `src/utils/request.js` 为准）
 * - 列表分页：常见为 `{ rows, total }` 或等价结构。
 * - 详情/写操作：`{ code, msg, data }`；失败时走统一错误提示。
 *
 * **查询**：日期、产品名、车型等可放在 `query.params`（如 `beginTime`/`endTime`、`productName`、`vehicleModelName`），与 `WmsSalesOrderMapper.xml` 一致。
 *
 * **写入**：`detailList` 随主表提交；行内 `_vehicleId` 仅前端绑定，须在组装 payload 前删除；列表汇总字段（如 `productNameSummary`）勿回传。
 */

/**
 * 分页查询销售订单列表。
 *
 * @param {Object} query 含 `pageNum`、`pageSize`、业务筛选字段及 `params` 扩展
 * @returns {Promise} GET `/wms/salesOrder/list`
 */
export function listSalesOrder(query) {
  return request({ url: '/wms/salesOrder/list', method: 'get', params: query })
}

/**
 * 按主键查询订单主表及明细 `detailList`。
 *
 * @param {number|string} id 订单主键
 * @returns {Promise} GET `/wms/salesOrder/{id}` → `data` 为订单对象（含 `detailList`）
 */
export function getSalesOrder(id) {
  return request({ url: '/wms/salesOrder/' + id, method: 'get' })
}

/**
 * 新增订单。订单号可空，由 `WmsSalesOrderServiceImpl#fillOrderNo` 生成（远程流水 `SALES_ORDER` 或本地 SO 日流水）。
 *
 * @param {Object} data 请求体：主表字段 + `detailList`
 * @returns {Promise} POST `/wms/salesOrder`
 */
export function addSalesOrder(data) {
  return request({ url: '/wms/salesOrder', method: 'post', data })
}

/**
 * 修改订单。后台对明细按订单 id **先删后插**，须传完整 `detailList`。
 *
 * @param {Object} data 须含 `id` 与完整明细
 * @returns {Promise} PUT `/wms/salesOrder`
 */
export function updateSalesOrder(data) {
  return request({ url: '/wms/salesOrder', method: 'put', data: data })
}

/**
 * 删除订单（支持批量，路径规则与若依其它模块一致）。
 *
 * @param {number|string} ids 单个 id 或逗号分隔多 id
 * @returns {Promise} DELETE `/wms/salesOrder/{ids}`
 */
export function delSalesOrder(ids) {
  return request({ url: '/wms/salesOrder/' + ids, method: 'delete' })
}

/**
 * 导出销售订单 Excel。Controller 为 POST + query，与列表条件一致但**不分页**，大数据量时注意超时。
 *
 * @param {Object} query 与 `listSalesOrder` 相同筛选条件
 * @returns {Promise} POST `/wms/salesOrder/export`
 */
export function exportSalesOrder(query) {
  return request({ url: '/wms/salesOrder/export', method: 'post', params: query })
}
