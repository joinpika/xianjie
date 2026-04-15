import request from '@/utils/request'

/**
 * WMS 地区树 API 模块
 *
 * **后端**：`ruoyi-wms` → `com.ruoyi.wms.controller.WmsAreaController`，统一前缀 `/wms/area`。
 * **网关**：完整 URL 由 `@/utils/request` 与 `VITE_APP_BASE_API` 等拼接，审查时对照网关/Nacos。
 *
 * **典型调用**
 * | 场景 | 调用方 |
 * |------|--------|
 * | 客户选择弹窗左侧区域树 | `src/components/CustomerSelectDialog/index.vue` → `areaTreeselect` |
 * | 地区档案维护（若有独立页） | 管理端地区 CRUD → `listWmsArea`、`addWmsArea` 等 |
 *
 * **响应约定**（与若依 `request` 拦截器一致，以 `src/utils/request.js` 为准）
 * - `treeselect` / `cascader`：常见为 `{ code, msg, data }`，`data` 为树节点数组（含 `children`）。
 * - 列表分页：`{ rows, total }`。
 * - 写操作：`{ code, msg }`。
 *
 * **树数据字段**：后端 `WmsArea` 使用 `areaName`、`children`；前端 `CustomerSelectDialog` 内 `normalizeAreaTreeNodes` 已兼容 `label`/`value` 别名。
 */

/**
 * 获取地区树（下拉/树组件用），对应 `GET /wms/area/treeselect`。
 * 后端忽略入参对象，返回整棵 `selectWmsAreaTreeList()` 结果。
 *
 * @param {Object} [query] 可选，与 Controller 签名对齐预留
 * @returns {Promise} `data` 为 `WmsArea` 树数组
 */
export function areaTreeselect(query) {
  return request({
    url: '/wms/area/treeselect',
    method: 'get',
    params: query
  })
}

/**
 * 分页查询地区列表（管理端）。
 *
 * @param {Object} query `pageNum`、`pageSize` 及 `WmsArea` 查询字段
 * @returns {Promise} GET `/wms/area/list`
 */
export function listWmsArea(query) {
  return request({
    url: '/wms/area/list',
    method: 'get',
    params: query
  })
}

/**
 * 级联选择器格式数据（`value`/`label`/`children`），对应 `GET /wms/area/cascader`。
 *
 * @returns {Promise} `data` 为级联节点数组
 */
export function areaCascader() {
  return request({
    url: '/wms/area/cascader',
    method: 'get'
  })
}

export { areaCascader as getWmsAreaCascader }

/**
 * 地区详情。
 *
 * @param {number|string} id 地区主键
 * @returns {Promise} GET `/wms/area/{id}`
 */
export function getWmsArea(id) {
  return request({
    url: '/wms/area/' + id,
    method: 'get'
  })
}

/**
 * 新增地区节点。
 *
 * @param {Object} data 请求体 `WmsArea`
 * @returns {Promise} POST `/wms/area`
 */
export function addWmsArea(data) {
  return request({
    url: '/wms/area',
    method: 'post',
    data
  })
}

/**
 * 修改地区节点。
 *
 * @param {Object} data 须含 `id`
 * @returns {Promise} PUT `/wms/area`
 */
export function updateWmsArea(data) {
  return request({
    url: '/wms/area',
    method: 'put',
    data
  })
}

/**
 * 批量删除地区。
 *
 * @param {number|string} ids 路径参数，多个 id 逗号拼接
 * @returns {Promise} DELETE `/wms/area/{ids}`
 */
export function delWmsArea(ids) {
  return request({
    url: '/wms/area/' + ids,
    method: 'delete'
  })
}

/**
 * 导出地区列表 Excel。
 *
 * @param {Object} query 与列表查询一致
 * @returns {Promise} POST `/wms/area/export`
 */
export function exportWmsArea(query) {
  return request({
    url: '/wms/area/export',
    method: 'post',
    params: query
  })
}

/**
 * 同层级地区名称唯一性校验。
 *
 * @param {Object} data 含 `id`（编辑）、`parentId`、`areaName` 等与后端 `WmsArea` 一致
 * @returns {Promise} GET `/wms/area/checkAreaNameUnique` → `data === true` 表示名称可用（与 Controller 返回语义一致：`success(!service.check...)`）
 */
export function checkWmsAreaNameUnique(data) {
  return request({
    url: '/wms/area/checkAreaNameUnique',
    method: 'get',
    params: data
  })
}

// 简写别名导出（兼容视图导入）
export { listWmsArea as listArea }
export { getWmsArea as getArea }
export { addWmsArea as addArea }
export { updateWmsArea as updateArea }
export { delWmsArea as delArea }
export { exportWmsArea as exportArea }
export { checkWmsAreaNameUnique as checkAreaNameUnique }
