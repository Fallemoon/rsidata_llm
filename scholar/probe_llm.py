#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""验证 LLM 端点是否可达（不回显密钥）。

依次尝试：
  1) 直连
  2) 走本地代理 127.0.0.1:7897
每个尝试都用 GET /v1/models 探活（便宜），再失败就退出。
"""
import json
import os
import ssl
import sys
import time
import urllib.error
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
url = cfg["url"]
key = cfg["key"]
model = cfg.get("model", "")
# chat/completions -> models（探活更便宜）
probe = url.rstrip("/")
if probe.endswith("/chat/completions"):
    probe = probe[: -len("/chat/completions")] + "/models"

print(f"  url   : {url}")
print(f"  model : {model}")
print(f"  key   : {key[:6]}…（{len(key)} 字符，已脱敏）")
print(f"  探活  : {probe}")
print()

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE


def attempt(label, proxy):
    handler = urllib.request.ProxyHandler({"http": proxy, "https": proxy} if proxy else {})
    opener = urllib.request.build_opener(handler, urllib.request.HTTPSHandler(context=ctx))
    req = urllib.request.Request(probe, headers={
        "Authorization": key,
        "Accept": "application/json",
        "User-Agent": "dsh-probe",
    })
    t0 = time.time()
    try:
        with opener.open(req, timeout=12) as r:
            body = r.read(400).decode("utf-8", "replace")
            print(f"  [{label}] ✓ HTTP {r.status}  {time.time()-t0:.1f}s")
            print(f"          {body[:200]}")
            return True
    except urllib.error.HTTPError as e:
        body = e.read(300).decode("utf-8", "replace")
        print(f"  [{label}] HTTP {e.code}  {time.time()-t0:.1f}s  （端点可达，鉴权/路径有问题）")
        print(f"          {body[:200]}")
        return e.code < 500
    except Exception as e:
        print(f"  [{label}] ✗ {type(e).__name__}: {str(e)[:110]}  {time.time()-t0:.1f}s")
        return False


ok = attempt("直连", None)
if not ok:
    ok = attempt("代理 7897", "http://127.0.0.1:7897")

sys.exit(0 if ok else 1)
