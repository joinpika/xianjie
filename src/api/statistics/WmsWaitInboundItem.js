import request from '@/utils/request'

// 查询待入库明细（每条物料一行，二维码存储于此，不绑定批次号）列表
export function listWmsWaitInboundItem(query) {
  return request({
    url: '/wms/WmsWaitInboundItem/list',
    method: 'get',
    params: query
  })
}

// 查询待入库明细（每条物料一行，二维码存储于此，不绑定批次号）详细
export function getWmsWaitInboundItem(id) {
  return request({
    url: '/wms/WmsWaitInboundItem/' + id,
    method: 'get'
  })
}

// 新增待入库明细（每条物料一行，二维码存储于此，不绑定批次号）
export function addWmsWaitInboundItem(data) {
  return request({
    url: '/wms/WmsWaitInboundItem',
    method: 'post',
    data: data
  })
}

// 修改待入库明细（每条物料一行，二维码存储于此，不绑定批次号）
export function updateWmsWaitInboundItem(data) {
  return request({
    url: '/wms/WmsWaitInboundItem',
    method: 'put',
    data: data
  })
}

// 删除待入库明细（每条物料一行，二维码存储于此，不绑定批次号）
export function delWmsWaitInboundItem(id) {
  return request({
    url: '/wms/WmsWaitInboundItem/' + id,
    method: 'delete'
  })
}
