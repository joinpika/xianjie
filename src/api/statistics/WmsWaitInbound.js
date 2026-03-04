import request from '@/utils/request'

// 查询待入库主表列表
export function listWmsWaitInbound(query) {
  return request({
    url: '/wms/WmsWaitInbound/list',
    method: 'get',
    params: query
  })
}

// 查询待入库主表详细
export function getWmsWaitInbound(id) {
  return request({
    url: '/wms/WmsWaitInbound/' + id,
    method: 'get'
  })
}

// 新增待入库主表
export function addWmsWaitInbound(data) {
  return request({
    url: '/wms/WmsWaitInbound',
    method: 'post',
    data: data
  })
}

// 修改待入库主表
export function updateWmsWaitInbound(data) {
  return request({
    url: '/wms/WmsWaitInbound',
    method: 'put',
    data: data
  })
}

// 删除待入库主表
export function delWmsWaitInbound(id) {
  return request({
    url: '/wms/WmsWaitInbound/' + id,
    method: 'delete'
  })
}
