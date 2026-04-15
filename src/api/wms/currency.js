import request from '@/utils/request'

// 结算币种API
export function listCurrency(query) {
  return request({
    url: '/wms/currency/list',
    method: 'get',
    params: query
  })
}

export function currencySelect() {
  return request({
    url: '/wms/currency/select',
    method: 'get'
  })
}

export function getCurrency(id) {
  return request({
    url: '/wms/currency/' + id,
    method: 'get'
  })
}

export function addCurrency(data) {
  return request({
    url: '/wms/currency',
    method: 'post',
    data: data
  })
}

export function updateCurrency(data) {
  return request({
    url: '/wms/currency',
    method: 'put',
    data: data
  })
}

export function delCurrency(ids) {
  return request({
    url: '/wms/currency/' + ids,
    method: 'delete'
  })
}

// 检查币种名称是否唯一
export function checkCurrencyNameUnique(currencyName, id) {
  return request({
    url: '/wms/currency/checkCurrencyNameUnique',
    method: 'get',
    params: { currencyName, id }
  })
}

// 检查币种编码是否唯一
export function checkCurrencyCodeUnique(currencyCode, id) {
  return request({
    url: '/wms/currency/checkCurrencyCodeUnique',
    method: 'get',
    params: { currencyCode, id }
  })
}