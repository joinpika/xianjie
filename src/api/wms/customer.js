import request from '@/utils/request'

/**
 * WMS 客户主数据 API 模块
 *
 * **后端**：`ruoyi-wms` → `com.ruoyi.wms.controller.WmsCustomerController`，统一前缀 `/wms/customer`。
 * **网关**：实际 URL 仍由 `@/utils/request` 拼接 `VITE_APP_BASE_API` 等环境配置，审查时对照 Nacos/网关路由。
 *
 * **与销售前端的对应关系**
 * | 场景 | 典型调用方 |
 * |------|------------|
 * | 订单/合同弹窗选客户后拉联系人、车型 | `views/sales/order`、`views/sales/contract` → `getCustomer`、`listCustomerVehicles` |
 * | 发货/退货列表筛客户 | `views/sales/delivery`、`views/sales/return` → `customerSelect` |
 * | 发货保存前校验 | `views/sales/delivery` → `checkAllowShip`（与 `WmsDeliveryNoticeServiceImpl#assertCustomerAllowShip` 一致） |
 * | 客户档案 CRUD 页 | 管理端客户维护 → `listCustomer` / `addCustomer` / `updateCustomer` / `delCustomer` |
 *
 * **响应约定**（与若依 `request` 拦截器一致，审查以项目封装为准）
 * - 列表分页：`{ rows, total }` 或包装在 `data` 内，以实际 `request.js` 为准。
 * - 单条/操作：`{ code, msg, data }`；`checkAllowShip` 不通过时 `code !== 200` 且 `msg` 为业务提示文案。
 *
 * **非本 Controller**：`getCustomerTypeByDict`、`getCurrencyByDict` 走 `/system/dict/data/type/{dictType}`，属系统字典服务。
 *
 * **目录说明**：与本目录 `wmsArea.js`（地区树）并列维护；新增其它 `*.js` 时请沿用相同注释结构（后端 FQCN、网关、响应约定、调用关系表）。
 */

/**
 * 分页查询客户档案（管理端列表）。
 *
 * @param {Object} query 查询体：含 `pageNum`、`pageSize` 及 WmsCustomer 查询字段；与后端 `WmsCustomer` 入参一致。
 * @returns {Promise} GET `/wms/customer/list` → TableDataInfo 形态列表。
 */
export function listCustomer(query) {
  return request({
    url: '/wms/customer/list',
    method: 'get',
    params: query
  })
}

/**
 * 客户下拉数据源（全量轻量，无分页）。
 * 后端 `WmsCustomerController#select` 当前忽略入参，直接 `selectWmsCustomerAll()`；若以后要按条件筛选，可再增加重载或新函数避免破坏现有调用。
 *
 * @returns {Promise} GET `/wms/customer/select` → 一般为 `{ data: Array<客户> }`。
 */
export function customerSelect() {
  return request({
    url: '/wms/customer/select',
    method: 'get'
  })
}

/**
 * 客户详情（含子表：联系人、车型等，用于订单选联系人等）。
 *
 * @param {number|string} id 客户主键
 * @returns {Promise} GET `/wms/customer/{id}` → `{ data: WmsCustomer }`。
 */
export function getCustomer(id) {
  return request({
    url: '/wms/customer/' + id,
    method: 'get'
  })
}

/**
 * 新增客户。
 *
 * @param {Object} data 请求体，与 `WmsCustomer` 及后台校验字段一致。
 * @returns {Promise} POST `/wms/customer`。
 */
export function addCustomer(data) {
  return request({
    url: '/wms/customer',
    method: 'post',
    data: data
  })
}

/**
 * 修改客户。
 * **后台约束**：`WmsCustomerController#edit` 会保留原 `debtAmount`，禁止通过本接口改欠款；审查财务字段时注意。
 *
 * @param {Object} data 请求体，须含 `id`。
 * @returns {Promise} PUT `/wms/customer`。
 */
export function updateCustomer(data) {
  return request({
    url: '/wms/customer',
    method: 'put',
    data: data
  })
}

/**
 * 删除客户（支持批量）。
 *
 * @param {number|string|Array} ids 单个 id 或多个 id 拼接（与若依惯例一致，常见为逗号分隔字符串）。
 * @returns {Promise} DELETE `/wms/customer/{ids}`。
 */
export function delCustomer(ids) {
  return request({
    url: '/wms/customer/' + ids,
    method: 'delete'
  })
}

/**
 * 校验客户是否允许发货。
 * 未开启时接口返回**失败**（非 200 或业务 code），前端在发货「正常」保存前应调用；作废单可不调（与后台 docStatus 判断一致）。
 *
 * @param {number|string} id 客户主键
 * @returns {Promise} GET `/wms/customer/checkAllowShip/{id}`。
 */
export function checkAllowShip(id) {
  return request({
    url: '/wms/customer/checkAllowShip/' + id,
    method: 'get'
  })
}

/**
 * 客户编码唯一性校验（表单 async-validator 常用）。
 *
 * @param {string} customerCode 待校验编码
 * @param {number|undefined} id 编辑时传当前客户 id，新增可不传；与后端 `checkCustomerCodeUnique` 一致。
 * @returns {Promise} GET `/wms/customer/checkCustomerCodeUnique` → `data === true` 表示唯一。
 */
export function checkCustomerCodeUnique(customerCode, id) {
  return request({
    url: '/wms/customer/checkCustomerCodeUnique',
    method: 'get',
    params: { customerCode, id }
  })
}

/**
 * 指定客户下的车型列表（客户车型子表），供销售订单/合同勾选明细。
 *
 * @param {number|string} customerId 客户主键
 * @returns {Promise} GET `/wms/customer/vehicles/{customerId}`。
 */
export function listCustomerVehicles(customerId) {
  return request({
    url: '/wms/customer/vehicles/' + customerId,
    method: 'get'
  })
}

/**
 * 按字典类型拉取客户类型等选项（**非** `/wms` 模块）。
 *
 * @param {string} dictType 字典类型编码
 * @returns {Promise} GET `/system/dict/data/type/{dictType}`。
 */
export function getCustomerTypeByDict(dictType) {
  return request({
    url: '/system/dict/data/type/' + dictType,
    method: 'get'
  })
}

/**
 * 按字典类型拉取结算币种等选项（**非** `/wms` 模块）。
 *
 * @param {string} dictType 字典类型编码
 * @returns {Promise} GET `/system/dict/data/type/{dictType}`。
 */
export function getCurrencyByDict(dictType) {
  return request({
    url: '/system/dict/data/type/' + dictType,
    method: 'get'
  })
}
