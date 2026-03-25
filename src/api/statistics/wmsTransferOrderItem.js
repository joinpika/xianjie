import request from "@/utils/request";

// 查询调拨明细列表
export function listWmsTransferOrderItem(query) {
  return request({
    url: "/wms/wmsTransferOrderItem/list",
    method: "get",
    params: query,
  });
}

// 查询调拨明细详细
export function getWmsTransferOrderItem(id) {
  return request({
    url: "/wms/wmsTransferOrderItem/" + id,
    method: "get",
  });
}

// 新增调拨明细
export function addWmsTransferOrderItem(data) {
  return request({
    url: "/wms/wmsTransferOrderItem",
    method: "post",
    data: data,
  });
}

// 修改调拨明细
export function updateWmsTransferOrderItem(data) {
  return request({
    url: "/wms/wmsTransferOrderItem",
    method: "put",
    data: data,
  });
}

// 删除调拨明细
export function delWmsTransferOrderItem(id) {
  return request({
    url: "/wms/wmsTransferOrderItem/" + id,
    method: "delete",
  });
}
