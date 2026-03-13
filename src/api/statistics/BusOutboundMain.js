import request from '@/utils/request'

// 查询出库单主列表
export function listBusOutboundMain(query) {
  return request({
    url: '/wms/BusOutboundMain/list',
    method: 'get',
    params: query
  })
}

// 查询出库单主详细
export function getBusOutboundMain(id) {
  return request({
    url: '/wms/BusOutboundMain/' + id,
    method: 'get'
  })
}

// 新增出库单主
export function addBusOutboundMain(data) {
  return request({
    url: '/wms/BusOutboundMain',
    method: 'post',
    data: data
  })
}

// 修改出库单主
export function updateBusOutboundMain(data) {
  return request({
    url: '/wms/BusOutboundMain',
    method: 'put',
    data: data
  })
}

// 删除出库单主
export function delBusOutboundMain(id) {
  return request({
    url: '/wms/BusOutboundMain/' + id,
    method: 'delete'
  })
}
