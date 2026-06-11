#!/usr/bin/env python3
"""Reads jobs.json: a list of {path, name, content_type, url, fields:{...}}.
Uploads each file to S3 via presigned multipart POST. Prints per-job status."""
import json, sys, urllib.request, uuid as _uuid, os

JOBS = sys.argv[1] if len(sys.argv) > 1 else "jobs.json"
with open(JOBS) as f:
    jobs = json.load(f)

crlf = "\r\n"
ok = 0
for j in jobs:
    path = j["path"]; name = j["name"]; ct = j["content_type"]
    url = j["url"]; fields = j["fields"]
    boundary = "----" + _uuid.uuid4().hex
    parts = []
    for k, v in fields.items():
        parts.append(f'--{boundary}{crlf}Content-Disposition: form-data; name="{k}"{crlf}{crlf}{v}{crlf}'.encode())
    parts.append(f'--{boundary}{crlf}Content-Disposition: form-data; name="Content-Type"{crlf}{crlf}{ct}{crlf}'.encode())
    parts.append(f'--{boundary}{crlf}Content-Disposition: form-data; name="file"; filename="{name}"{crlf}Content-Type: {ct}{crlf}{crlf}'.encode())
    body = b"".join(parts) + open(path, "rb").read() + f"{crlf}--{boundary}--{crlf}".encode()
    req = urllib.request.Request(url, data=body, headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    try:
        r = urllib.request.urlopen(req)
        print(f"OK {r.status} {name}")
        ok += 1
    except urllib.error.HTTPError as e:
        print(f"FAIL {e.code} {name}: {e.read()[:200]}")
    except Exception as e:
        print(f"ERR {name}: {e}")
print(f"--- {ok}/{len(jobs)} uploaded ---")
