import request from "@/utils/request";

// 查询调拨主表列表
export function listWmsTransferOrder(query) {
  return request({
    url: "/wms/wmsTransferOrder/list",
    method: "get",
    params: query,
  });
}

// 查询调拨主表详细
export function getWmsTransferOrder(id) {
  return request({
    url: "/wms/wmsTransferOrder/" + id,
    method: "get",
  });
}

// 新增调拨主表
export function addWmsTransferOrder(data) {
  return request({
    url: "/wms/wmsTransferOrder",
    method: "post",
    data: data,
  });
}

// 修改调拨主表
export function updateWmsTransferOrder(data) {
  return request({
    url: "/wms/wmsTransferOrder",
    method: "put",
    data: data,
  });
}

// 删除调拨主表
export function delWmsTransferOrder(id) {
  return request({
    url: "/wms/wmsTransferOrder/" + id,
    method: "delete",
  });
}

// 查询可调拨数量
export function listWmsAvailableStock(query) {
  return request({
    url: "/wms/wmsTransferOrder/availableStock",
    method: "get",
    params: query,
  });
}