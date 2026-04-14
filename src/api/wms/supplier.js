import request from '@/utils/request'

// 供应商信息API
export function listSupplier(query) {
  return request({
    url: '/wms/supplier/list',
    method: 'get',
    params: query
  })
}

export function supplierSelect() {
  return request({
    url: '/wms/supplier/select',
    method: 'get'
  })
}

export function getSupplier(id) {
  return request({
    url: '/wms/supplier/' + id,
    method: 'get'
  })
}

export function addSupplier(data) {
  return request({
    url: '/wms/supplier',
    method: 'post',
    data: data
  })
}

export function updateSupplier(data) {
  return request({
    url: '/wms/supplier',
    method: 'put',
    data: data
  })
}

export function delSupplier(ids) {
  return request({
    url: '/wms/supplier/' + ids,
    method: 'delete'
  })
}

export function checkSupplierAllowShip(id) {
  return request({
    url: '/wms/supplier/checkAllowShip/' + id,
    method: 'get'
  })
}

// 检查供应商编码是否唯一
export function checkSupplierCodeUnique(supplierCode, id) {
  return request({
    url: '/wms/supplier/checkSupplierCodeUnique',
    method: 'get',
    params: { supplierCode, id }
  })
}