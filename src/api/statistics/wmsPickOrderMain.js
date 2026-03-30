import request from '@/utils/request'

// 查询拣货单主表列表
export function listWmsPickOrderMain(query) {
  return request({
    url: '/wms/wmsPickOrderMain/list',
    method: 'get',
    params: query
  })
}

// 查询拣货单主表详细
export function getWmsPickOrderMain(id) {
  return request({
    url: '/wms/wmsPickOrderMain/' + id,
    method: 'get'
  })
}

// 新增拣货单主表
export function addWmsPickOrderMain(data) {
  return request({
    url: '/wms/wmsPickOrderMain',
    method: 'post',
    data: data
  })
}

// 修改拣货单主表
export function updateWmsPickOrderMain(data) {
  return request({
    url: '/wms/wmsPickOrderMain',
    method: 'put',
    data: data
  })
}

// 删除拣货单主表
export function delWmsPickOrderMain(id) {
  return request({
    url: '/wms/wmsPickOrderMain/' + id,
    method: 'delete'
  })
}

//获取待分配拣货单列表（下拉选择）
export function getPickList(query) {
  return request({
    url: '/wms/fifo/pc/pickList',
    method: 'get',
    params: query
  })
}

// PC 端 - 分配拣货任务
export function assignPickTask(data) {
  return request({
    url: '/wms/fifo/pc/assign',
    method: 'post',
    data: data
  })
}