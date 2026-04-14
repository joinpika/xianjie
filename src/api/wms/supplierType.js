import request from '@/utils/request'

// 供应商类型API
export function listSupplierType(query) {
  return request({
    url: '/wms/supplierType/list',
    method: 'get',
    params: query
  })
}

export function supplierTypeSelect() {
  return request({
    url: '/wms/supplierType/select',
    method: 'get'
  })
}

export function getSupplierType(id) {
  return request({
    url: '/wms/supplierType/' + id,
    method: 'get'
  })
}

export function addSupplierType(data) {
  return request({
    url: '/wms/supplierType',
    method: 'post',
    data: data
  })
}

export function updateSupplierType(data) {
  return request({
    url: '/wms/supplierType',
    method: 'put',
    data: data
  })
}

export function delSupplierType(ids) {
  return request({
    url: '/wms/supplierType/' + ids,
    method: 'delete'
  })
}

// 检查供应商类型名称是否唯一
export function checkSupplierTypeNameUnique(typeName, id) {
  return request({
    url: '/wms/supplierType/checkSupplierTypeNameUnique',
    method: 'get',
    params: { typeName, id }
  })
}

// 检查供应商类型编码是否唯一
export function checkSupplierTypeCodeUnique(typeCode, id) {
  return request({
    url: '/wms/supplierType/checkSupplierTypeCodeUnique',
    method: 'get',
    params: { typeCode, id }
  })
}