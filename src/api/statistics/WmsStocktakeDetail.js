import request from "@/utils/request";

// 查询盘点明细表列表
export function listWmsStocktakeDetail(query) {
  return request({
    url: "/wms/WmsStocktakeDetail/list",
    method: "get",
    params: query,
  });
}

// 查询盘点明细表详细
export function getWmsStocktakeDetail(id) {
  return request({
    url: "/wms/WmsStocktakeDetail/" + id,
    method: "get",
  });
}

// 新增盘点明细表
export function addWmsStocktakeDetail(data) {
  return request({
    url: "/wms/WmsStocktakeDetail",
    method: "post",
    data: data,
  });
}

// 修改盘点明细表
export function updateWmsStocktakeDetail(data) {
  return request({
    url: "/wms/WmsStocktakeDetail",
    method: "put",
    data: data,
  });
}

// 删除盘点明细表
export function delWmsStocktakeDetail(id) {
  return request({
    url: "/wms/WmsStocktakeDetail/" + id,
    method: "delete",
  });
}
