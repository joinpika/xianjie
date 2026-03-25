import request from "@/utils/request";

// 查询出库单明细（数字编码分类）列表
export function listBusOutboundDetail(query) {
  return request({
    url: "/wms/busOutboundDetail/list",
    method: "get",
    params: query,
  });
}

// 查询出库单明细（数字编码分类）详细
export function getBusOutboundDetail(id) {
  return request({
    url: "/wms/busOutboundDetail/" + id,
    method: "get",
  });
}

// 新增出库单明细（数字编码分类）
export function addBusOutboundDetail(data) {
  return request({
    url: "/wms/busOutboundDetail",
    method: "post",
    data: data,
  });
}

// 修改出库单明细（数字编码分类）
export function updateBusOutboundDetail(data) {
  return request({
    url: "/wms/busOutboundDetail",
    method: "put",
    data: data,
  });
}

// 删除出库单明细（数字编码分类）
export function delBusOutboundDetail(id) {
  return request({
    url: "/wms/busOutboundDetail/" + id,
    method: "delete",
  });
}
