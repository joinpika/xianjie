import request from "@/utils/request";

// 查询盘点计划表列表
export function listWmsStocktakePlan(query) {
  return request({
    url: "/wms/wmsStocktakePlan/list",
    method: "get",
    params: query,
  });
}

// 查询盘点计划表详细
export function getWmsStocktakePlan(id) {
  return request({
    url: "/wms/wmsStocktakePlan/" + id,
    method: "get",
  });
}

// 新增盘点计划表
export function addWmsStocktakePlan(data) {
  return request({
    url: "/wms/wmsStocktakePlan",
    method: "post",
    data: data,
  });
}

// 新增盘点计划表2
export function addSaveWithDetail(data) {
  return request({
    url: "/wms/wmsStocktakePlan/saveWithDetail",
    method: "post",
    data: data,
  });
}

// 查询盘点计划表详细2
export function getWmsStocktakeDetails(id) {
  return request({
    url: "/wms/wmsStocktakePlan/detail/" + id,
    method: "get",
  });
}

// 查询盘点计划表详细3
export function getWmsStocktakeDetailData(query) {
  return request({
    url: "/wms/WmsStocktakeDetail/list",
    method: "get",
    params: query,
  });
}

// 修改盘点计划表
export function updateWmsStocktakePlan(data) {
  return request({
    url: "/wms/wmsStocktakePlan",
    method: "put",
    data: data,
  });
}

// 删除盘点计划表
export function delWmsStocktakePlan(id) {
  return request({
    url: "/wms/wmsStocktakePlan/" + id,
    method: "delete",
  });
}
