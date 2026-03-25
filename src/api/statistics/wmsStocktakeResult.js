import request from "@/utils/request";

// 查询盘点结果汇总表列表
export function listWmsStocktakeResult(query) {
  return request({
    url: "/wms/wmsStocktakeResult/list",
    method: "get",
    params: query,
  });
}

// 查询盘点结果汇总表详细
export function getWmsStocktakeResult(id) {
  return request({
    url: "/wms/wmsStocktakeResult/" + id,
    method: "get",
  });
}

// 新增盘点结果汇总表
export function addWmsStocktakeResult(data) {
  return request({
    url: "/wms/wmsStocktakeResult",
    method: "post",
    data: data,
  });
}

// 修改盘点结果汇总表
export function updateWmsStocktakeResult(data) {
  return request({
    url: "/wms/wmsStocktakeResult",
    method: "put",
    data: data,
  });
}

// 删除盘点结果汇总表
export function delWmsStocktakeResult(id) {
  return request({
    url: "/wms/wmsStocktakeResult/" + id,
    method: "delete",
  });
}
