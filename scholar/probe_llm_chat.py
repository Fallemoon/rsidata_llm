#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""验证 LLM 能否真正生成（chat/completions），并核对配置里的 model 是否存在。

只打印模型 id 与前若干字符回复，不回显密钥。
"""
import json
import ssl
import sys
import time
import urllib.request

def _resolve_key():
    """密钥位置：环境变量 GPT_KEY_FILE > 本仓库 projects/ 下 > 本地源码目录。"""
    import os
    cands = []
    if os.environ.get("GPT_KEY_FILE"):
        cands.append(os.environ["GPT_KEY_FILE"])
    here = os.path.dirname(os.path.abspath(__file__))
    cands.append(os.path.join(os.path.dirname(here), "projects", "rsi-data-spring-boot",
                              "core-integration", "src", "main", "resources", "gpt-key", "key.json"))
    cands.append(os.path.join(r"D:\program_develop\rsidata", "rsi-data-spring-boot",
                              "core-integration", "src", "main", "resources", "gpt-key", "key.json"))
    for c in cands:
        if os.path.exists(c):
            return c
    raise SystemExit("找不到 gpt-key/key.json：请设置环境变量 GPT_KEY_FILE")


KEY_FILE = _resolve_key()
cfg = json.load(open(KEY_FILE, encoding="utf-8"))
key = cfg["key"]
model = cfg["model"]
chat = cfg["url"]
base = chat.rsplit("/chat/completions", 1)[0]
models_url = base + "/models"

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPSHandler(context=ctx))


def get(url):
    req = urllib.request.Request(url, headers={"Authorization": key, "Accept": "application/json"})
    with opener.open(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))


def post(url, payload):
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={
        "Authorization": key, "Content-Type": "application/json", "Accept": "application/json"})
    t0 = time.time()
    try:
        with opener.open(req, timeout=60) as r:
            return r.status, json.loads(r.read().decode("utf-8")), time.time() - t0
    except urllib.error.HTTPError as e:
        return e.code, e.read(500).decode("utf-8", "replace"), time.time() - t0


print("=== 1. 可用模型 ===")
try:
    ids = [m["id"] for m in get(models_url).get("data", [])]
    print(f"  共 {len(ids)} 个: {', '.join(ids)}")
    print(f"  配置的 model '{model}' 是否存在: {'✓ 在列表里' if model in ids else '✗ 不在列表里'}")
except Exception as e:
    print(f"  取模型列表失败: {type(e).__name__}: {e}")

print()
print("=== 2. 真实调用 chat/completions ===")
status, resp, dt = post(chat, {
    "model": model,
    "messages": [{"role": "user", "content": "只回答两个字：通了"}],
    "max_tokens": 32,
})
print(f"  HTTP {status}  {dt:.1f}s")
if status == 200 and isinstance(resp, dict):
    msg = resp.get("choices", [{}])[0].get("message", {})
    print(f"  role    : {msg.get('role')}")
    print(f"  content : {repr((msg.get('content') or '')[:120])}")
    print(f"  usage   : {resp.get('usage')}")
    sys.exit(0)
else:
    print(f"  响应: {str(resp)[:400]}")
    sys.exit(1)
