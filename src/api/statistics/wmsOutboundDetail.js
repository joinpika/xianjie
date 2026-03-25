import request from "@/utils/request";

// 查询出库单明细（数字编码分类）列表
export function listWmsOutboundDetail(query) {
  return request({
    url: "/wms/wmsOutboundDetail/list",
    method: "get",
    params: query,
  });
}

// 查询出库单明细（数字编码分类）详细
export function getWmsOutboundDetail(id) {
  return request({
    url: "/wms/wmsOutboundDetail/" + id,
    method: "get",
  });
}

// 新增出库单明细（数字编码分类）
export function addWmsOutboundDetail(data) {
  return request({
    url: "/wms/wmsOutboundDetail",
    method: "post",
    data: data,
  });
}

// 修改出库单明细（数字编码分类）
export function updateWmsOutboundDetail(data) {
  return request({
    url: "/wms/wmsOutboundDetail",
    method: "put",
    data: data,
  });
}

// 删除出库单明细（数字编码分类）
export function delWmsOutboundDetail(id) {
  return request({
    url: "/wms/wmsOutboundDetail/" + id,
    method: "delete",
  });
}
