import request from '@/utils/request'

// 查询物料仓库最低库存配置列表
export function listWmsMaterialWhSafety(query) {
  return request({
    url: '/wms/material/wh/safety/list',
    method: 'get',
    params: query
  })
}

// 查询物料仓库最低库存配置详细
export function getWmsMaterialWhSafety(id) {
  return request({
    url: '/wms/material/wh/safety/' + id,
    method: 'get'
  })
}

// 新增物料仓库最低库存配置
export function addWmsMaterialWhSafety(data) {
  return request({
    url: '/wms/material/wh/safety',
    method: 'post',
    data: data
  })
}

// 修改物料仓库最低库存配置
export function updateWmsMaterialWhSafety(data) {
  return request({
    url: '/wms/material/wh/safety',
    method: 'put',
    data: data
  })
}

// 删除物料仓库最低库存配置
export function delWmsMaterialWhSafety(id) {
  return request({
    url: '/wms/material/wh/safety/' + id,
    method: 'delete'
  })
}
