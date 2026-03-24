import request from '@/utils/request'

// 查询条码规则配置列表
export function listWmsRuleConfig(query) {
  return request({
    url: '/wms/wmsRuleConfig/list',
    method: 'get',
    params: query
  })
}

// 查询条码规则配置详细
export function getWmsRuleConfig(ruleId) {
  return request({
    url: '/wms/wmsRuleConfig/' + ruleId,
    method: 'get'
  })
}

// 新增条码规则配置
export function addWmsRuleConfig(data) {
  return request({
    url: '/wms/wmsRuleConfig',
    method: 'post',
    data: data
  })
}

// 修改条码规则配置
export function updateWmsRuleConfig(data) {
  return request({
    url: '/wms/wmsRuleConfig',
    method: 'put',
    data: data
  })
}

// 删除条码规则配置
export function delWmsRuleConfig(ruleId) {
  return request({
    url: '/wms/wmsRuleConfig/' + ruleId,
    method: 'delete'
  })
}
