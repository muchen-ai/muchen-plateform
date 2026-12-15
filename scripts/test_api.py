"""仅用于隔离的本地测试库。先导入本地管理员与 scripts/test_members.sql。"""
import base64
import json
import os
import re
from urllib import request
from uuid import uuid4

BASE = os.getenv("API_BASE_URL", "http://127.0.0.1:48080").rstrip("/")
PASSWORD = os.getenv("API_TEST_PASSWORD", "admin123")
APP, ADMIN = "/app-api/feedback", "/admin-api/feedback"
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=")


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise ValueError("本地测试禁止重定向")


http = request.build_opener(request.ProxyHandler({}), NoRedirect())


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def api(path, token=None, body=None, method="GET", expected=0, tenant="1"):
    headers = {"tenant-id": tenant}
    if token:
        headers["Authorization"] = "Bearer " + token
    if isinstance(body, bytes):
        headers["Content-Type"] = "multipart/form-data; boundary=fixture"
        body = (b'--fixture\r\nContent-Disposition: form-data; name="file"; filename="test.png"\r\n'
                b"Content-Type: image/png\r\n\r\n" + body + b"\r\n--fixture--\r\n")
    elif body is not None:
        headers["Content-Type"] = "application/json"
        body = json.dumps(body).encode()

    req = request.Request(BASE + path, body, headers, method=method)
    with http.open(req, timeout=25) as response:
        if response.headers.get_content_type() == "image/png":
            check(expected == 0, f"{path} 不应返回图片")
            check("no-store" in response.headers["Cache-Control"], "反馈图片禁止缓存")
            return response.read()
        result = json.load(response)
    check(result["code"] == expected,
          f'{method} {path} 期望 {expected}，实际 {result["code"]}，{result.get("msg")}')
    return result.get("data")


def member(mobile):
    return api("/app-api/member/auth/login", body={"mobile": mobile, "password": PASSWORD},
               method="POST")["accessToken"]


def feedback(admin):
    owner = member("13800000011")
    other = member("13800000012")
    api(APP + "/page", expected=401)
    api(ADMIN + "/page", owner, expected=403)
    api(APP + "/page", owner, expected=403, tenant="2")
    api(APP + "/upload", owner, b"invalid", "POST", 400)
    image = api(APP + "/upload", owner, PNG, "POST")
    attachment = f"/attachment?id={image}"
    api(ADMIN + attachment, admin, expected=1050000002)
    api(APP + attachment, other, expected=1050000002)
    data = {"requestId": uuid4().hex, "content": "希望增加夜间模式", "attachmentIds": [image]}
    api(APP + "/create", other, data, "POST", 400)
    api(APP + "/create", owner, dict(data, content=" "), "POST", 400)
    ticket = api(APP + "/create", owner, data, "POST")
    check(api(APP + "/create", owner, data, "POST") == ticket, "重试产生了重复记录")
    api(APP + "/create", owner, dict(data, content="修改后的内容"), "POST", 400)
    api(APP + "/create", owner, dict(data, requestId=uuid4().hex), "POST", 400)
    detail = f"/get?id={ticket}"
    api(APP + detail, other, expected=1050000000)
    check(api(APP + attachment, owner) == PNG, "会员端图片不一致")
    check(api(ADMIN + attachment, admin) == PNG, "管理端图片不一致")
    for prefix, token in [(APP, owner), (ADMIN, admin)]:
        page = api(prefix + "/page?pageNo=1&pageSize=10&status=0", token)
        check(page["total"] >= 1 and any(row["id"] == ticket for row in page["list"]), "待处理分页未找到反馈")
        item = api(prefix + detail, token)
        check(item["attachmentIds"] == [image] and item["status"] == 0, "反馈详情不一致")
    check(all(row["id"] != ticket for row in api(APP + "/page", other)["list"]), "越权查看反馈列表")

    reply = {"id": ticket, "reply": "已收到建议"}
    api(ADMIN + "/reply", admin, reply, "PUT", 1050000001)
    api(ADMIN + "/accept", admin, {"id": ticket}, "PUT")
    api(ADMIN + "/accept", admin, {"id": ticket}, "PUT", 1050000001)
    check(api(APP + detail, owner)["status"] == 1, "会员端未同步受理状态")
    api(ADMIN + "/reply", admin, dict(reply, reply=""), "PUT", 400)
    api(ADMIN + "/reply", admin, reply, "PUT")
    api(ADMIN + "/reply", admin, dict(reply, reply="覆盖"), "PUT", 1050000001)
    result = api(APP + detail, owner)
    check(result["status"] == 2 and result["reply"] == reply["reply"], "会员端回复不一致")
    print("反馈登录、私有图片、越权、幂等、分页与受理回复通过")


def decoration(admin):
    prefix = "/admin-api/app/decorate-template"
    public = "/app-api/app/decorate/template"
    current = api(prefix + "/get", admin)
    # 管理端空首页为 {}，用户端为 null，以便回退至客户端内置首页。
    initial_public = api(public)
    original = {key: current.get(key) for key in ("name", "property", "home", "user")}
    home = {"components": [{"id": "TitleBar", "property": {"title": "接口回归验证"}}]}
    updated = dict(original, name="验证模板", home=home, id=current["id"], version=current["version"])
    api(prefix + "/update", admin, updated, "PUT")
    published = api(prefix + "/get", admin)
    try:
        check(published["version"] > current["version"] and published["canRestore"], "发布后应可恢复")
        check(api(public)["home"] == home, "装修内容未同步到用户端")
        api(prefix + "/update", admin, updated, "PUT", 409)
        api(prefix + "/restore", admin, {"id": current["id"], "version": current["version"]}, "PUT", 409)
        updated["version"] = published["version"]
        invalid = {"components": [{"id": "Unknown", "property": {}}]}
        api(prefix + "/update", admin, dict(updated, home=invalid), "PUT", 400)
        api(prefix + "/update", admin, dict(updated, property={"tabBar": {"items": []}}), "PUT", 400)
        check(api(public)["home"] == home, "非法装修覆盖了有效内容")
    finally:
        api(prefix + "/restore", admin, {"id": published["id"], "version": published["version"]}, "PUT")
    restored = api(prefix + "/get", admin)
    check(all(restored.get(k) == v for k, v in original.items()), "管理端装修内容未恢复")
    after = api(public)
    check(all(after.get(k) == initial_public.get(k) for k in original), "用户端装修内容未恢复")
    print("装修写入、非法组件与导航拦截、原模板恢复通过")


def config(admin):
    prefix = "/admin-api/app/config"
    current = api(prefix + "/get", admin)
    original = {key: current.get(key) for key in ("name", "logo", "cdnUrl", "share", "theme", "agreements")}
    updated = dict(original, name="接口验证-" + uuid4().hex[:6], theme={"primaryColor": "#126758"})
    updated["agreements"] = dict(original.get("agreements") or {}, aboutUs="接口回归验证")
    try:
        api(prefix + "/update", admin, updated, "PUT")
        public = api("/app-api/app/config")
        check(all(public.get(k) == v for k, v in updated.items()), "用户端应用配置未同步")
    finally:
        api(prefix + "/update", admin, original, "PUT")
    restored = api("/app-api/app/config")
    check(all(restored.get(k) == v for k, v in original.items()), "应用配置未恢复")
    print("应用配置写入、回读与恢复通过")


if __name__ == "__main__":
    check(re.fullmatch(r"http://(?:127\.0\.0\.1|localhost):[0-9]+", BASE), "仅允许本地隔离服务")
    session = api("/admin-api/system/auth/login", body={"username": "admin", "password": PASSWORD},
                  method="POST")
    admin_token = session["accessToken"]
    feedback(admin_token)
    decoration(admin_token)
    config(admin_token)
