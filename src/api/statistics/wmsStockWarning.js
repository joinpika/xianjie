import request from '@/utils/request'

// 查询库存预警列表
export function listWmsStockWarning(query) {
  return request({
    url: '/wms/wmsStockWarning/list',
    method: 'get',
    params: query
  })
}

// 查询库存预警详细
export function getWmsStockWarning(id) {
  return request({
    url: '/wms/wmsStockWarning/' + id,
    method: 'get'
  })
}

// 新增库存预警
export function addWmsStockWarning(data) {
  return request({
    url: '/wms/wmsStockWarning',
    method: 'post',
    data: data
  })
}

// 修改库存预警
export function updateWmsStockWarning(data) {
  return request({
    url: '/wms/wmsStockWarning',
    method: 'put',
    data: data
  })
}

// 删除库存预警
export function delWmsStockWarning(id) {
  return request({
    url: '/wms/wmsStockWarning/' + id,
    method: 'delete'
  })
}
