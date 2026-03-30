import request from "@/utils/request";

// 获取用户列表
export function getUserList(query) {
  return request({
    url: "/system/user/list",
    method: "get",
    params: query,
  });
}
