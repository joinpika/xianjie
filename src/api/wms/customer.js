import request from '@/utils/request'

// 客户信息API
export function listCustomer(query) {
  return request({
    url: '/wms/customer/list',
    method: 'get',
    params: query
  })
}

export function customerSelect() {
  return request({
    url: '/wms/customer/select',
    method: 'get'
  })
}

export function getCustomer(id) {
  return request({
    url: '/wms/customer/' + id,
    method: 'get'
  })
}

export function addCustomer(data) {
  return request({
    url: '/wms/customer',
    method: 'post',
    data: data
  })
}

export function updateCustomer(data) {
  return request({
    url: '/wms/customer',
    method: 'put',
    data: data
  })
}

export function delCustomer(ids) {
  return request({
    url: '/wms/customer/' + ids,
    method: 'delete'
  })
}

export function checkAllowShip(id) {
  return request({
    url: '/wms/customer/checkAllowShip/' + id,
    method: 'get'
  })
}

// 检查客户编码是否唯一
export function checkCustomerCodeUnique(customerCode, id) {
  return request({
    url: '/wms/customer/checkCustomerCodeUnique',
    method: 'get',
    params: { customerCode, id }
  })
}

// 客户类型 - 数据字典方式
export function getCustomerTypeByDict(dictType) {
  return request({
    url: '/system/dict/data/type/' + dictType,
    method: 'get'
  })
}

// 结算币种 - 数据字典方式
export function getCurrencyByDict(dictType) {
  return request({
    url: '/system/dict/data/type/' + dictType,
    method: 'get'
  })
}