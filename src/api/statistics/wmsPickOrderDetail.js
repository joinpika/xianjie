import request from '@/utils/request'

// 查询拣货单明细列表
export function listWmsPickOrderDetail(query) {
  return request({
    url: '/wms/wmsPickOrderDetail/list',
    method: 'get',
    params: query
  })
}

// 查询拣货单明细详细
export function getWmsPickOrderDetail(id) {
  return request({
    url: '/wms/wmsPickOrderDetail/' + id,
    method: 'get'
  })
}

// 新增拣货单明细
export function addWmsPickOrderDetail(data) {
  return request({
    url: '/wms/wmsPickOrderDetail',
    method: 'post',
    data: data
  })
}

// 修改拣货单明细
export function updateWmsPickOrderDetail(data) {
  return request({
    url: '/wms/wmsPickOrderDetail',
    method: 'put',
    data: data
  })
}

// 删除拣货单明细
export function delWmsPickOrderDetail(id) {
  return request({
    url: '/wms/wmsPickOrderDetail/' + id,
    method: 'delete'
  })
}
//获取拣货单详情
export function getFifoDetail(pickNo) {
  return request({
    url: '/wms/fifo/pda/detail/' + pickNo,
    method: 'get'
  })
}
