import request from '@/utils/request'

// 查询单位管理列表
export function listSysUnit(query) {
  return request({
    url: '/wms/sysUnit/list',
    method: 'get',
    params: query
  })
}

// 查询单位管理列表
export function listSysOptions(query) {
  return request({
    url: '/wms/sysUnit/selectOptions',
    method: 'get',
    params: query
  })
}

// 查询单位管理详细
export function getSysUnit(unitId) {
  return request({
    url: '/wms/sysUnit/' + unitId,
    method: 'get'
  })
}

// 新增单位管理
export function addSysUnit(data) {
  return request({
    url: '/wms/sysUnit',
    method: 'post',
    data: data
  })
}

// 修改单位管理
export function updateSysUnit(data) {
  return request({
    url: '/wms/sysUnit',
    method: 'put',
    data: data
  })
}

// 删除单位管理
export function delSysUnit(unitId) {
  return request({
    url: '/wms/sysUnit/' + unitId,
    method: 'delete'
  })
}
