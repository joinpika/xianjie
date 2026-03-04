import request from '@/utils/request'

// 查询产线信息主表列表
export function productionList(query) {
  return request({
    url: '/wms/BusProduction/list',
    method: 'get',
    params: query
  })
}

// 查询产线信息主表详细
export function getBusProduction(id) {
  return request({
    url: '/wms/BusProduction/' + id,
    method: 'get'
  })
}

// 新增产线信息主表
export function addBusProduction(data) {
  return request({
    url: '/wms/BusProduction',
    method: 'post',
    data: data
  })
}

// 修改产线信息主表
export function updateBusProduction(data) {
  return request({
    url: '/wms/BusProduction',
    method: 'put',
    data: data
  })
}

// 删除产线信息主表
export function delBusProduction(id) {
  return request({
    url: '/wms/BusProduction/' + id,
    method: 'delete'
  })
}
