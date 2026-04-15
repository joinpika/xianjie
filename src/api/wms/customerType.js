import request from '@/utils/request'

// 客户类型API
export function listCustomerType(query) {
  return request({
    url: '/wms/customerType/list',
    method: 'get',
    params: query
  })
}

export function customerTypeSelect() {
  return request({
    url: '/wms/customerType/select',
    method: 'get'
  })
}

export function getCustomerType(id) {
  return request({
    url: '/wms/customerType/' + id,
    method: 'get'
  })
}

export function addCustomerType(data) {
  return request({
    url: '/wms/customerType',
    method: 'post',
    data: data
  })
}

export function updateCustomerType(data) {
  return request({
    url: '/wms/customerType',
    method: 'put',
    data: data
  })
}

export function delCustomerType(ids) {
  return request({
    url: '/wms/customerType/' + ids,
    method: 'delete'
  })
}

// 检查客户类型名称是否唯一
export function checkCustomerTypeNameUnique(typeName, id) {
  return request({
    url: '/wms/customerType/checkCustomerTypeNameUnique',
    method: 'get',
    params: { typeName, id }
  })
}

// 检查客户类型编码是否唯一
export function checkCustomerTypeCodeUnique(typeCode, id) {
  return request({
    url: '/wms/customerType/checkCustomerTypeCodeUnique',
    method: 'get',
    params: { typeCode, id }
  })
}