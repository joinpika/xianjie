import request from '@/utils/request'

// 地区树API
export function listArea(query) {
  return request({
    url: '/wms/area/list',
    method: 'get',
    params: query
  })
}

export function areaTreeselect() {
  return request({
    url: '/wms/area/treeselect',
    method: 'get'
  })
}

export function areaCascader() {
  return request({
    url: '/wms/area/cascader',
    method: 'get'
  })
}

export function getArea(id) {
  return request({
    url: '/wms/area/' + id,
    method: 'get'
  })
}

export function addArea(data) {
  return request({
    url: '/wms/area',
    method: 'post',
    data: data
  })
}

export function updateArea(data) {
  return request({
    url: '/wms/area',
    method: 'put',
    data: data
  })
}

export function delArea(ids) {
  return request({
    url: '/wms/area/' + ids,
    method: 'delete'
  })
}

// 检查地区名称是否唯一
export function checkAreaNameUnique(areaName, parentId, id) {
  return request({
    url: '/wms/area/checkAreaNameUnique',
    method: 'get',
    params: { areaName, parentId, id }
  })
}