import request from '@/utils/request'

// 查询库存流水列表
export function listWmsInventoryFlow(query) {
  return request({
    url: '/wms/WmsInventoryFlow/list',
    method: 'get',
    params: query
  })
}

// 查询库存流水详细
export function getWmsInventoryFlow(id) {
  return request({
    url: '/wms/WmsInventoryFlow/' + id,
    method: 'get'
  })
}

// 新增库存流水
export function addWmsInventoryFlow(data) {
  return request({
    url: '/wms/WmsInventoryFlow',
    method: 'post',
    data: data
  })
}

// 修改库存流水
export function updateWmsInventoryFlow(data) {
  return request({
    url: '/wms/WmsInventoryFlow',
    method: 'put',
    data: data
  })
}

// 删除库存流水
export function delWmsInventoryFlow(id) {
  return request({
    url: '/wms/WmsInventoryFlow/' + id,
    method: 'delete'
  })
}
