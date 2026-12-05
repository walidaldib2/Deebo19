#!/usr/bin/env python3
"""Verify every service-worker precache asset exists in the built Android APK."""
import re
import sys
import zipfile

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 verify-android-apk-assets.py path/to/app-debug.apk")

apk_path = sys.argv[1]
sw_text = open("sw.js", encoding="utf-8").read()
match = re.search(r"const\s+CORE\s*=\s*\[(.*?)\];", sw_text, re.S)
if not match:
    raise SystemExit("Could not locate the service-worker CORE precache list.")

assets = re.findall(r"""["'](\./[^"']+)["']""", match.group(1))
if not assets:
    raise SystemExit("The service-worker CORE precache list is empty.")

with zipfile.ZipFile(apk_path) as apk:
    names = set(apk.namelist())
    missing = []
    for asset in assets:
        relative = asset.removeprefix("./")
        if relative == ".":
            continue
        apk_name = "assets/public/" + relative
        if apk_name not in names:
            missing.append((asset, apk_name))
    if "assets/public/ocr/lang/ara.traineddata" not in names:
        missing.append(("./ocr/lang/ara.traineddata", "assets/public/ocr/lang/ara.traineddata"))
    if "assets/public/ocr/lang/ara.traineddata.gz" in names:
        raise SystemExit("Unexpected .gz OCR asset found; Android must package the uncompressed traineddata file.")

if missing:
    details = "\n".join(f"  {source} -> {target}" for source, target in missing)
    raise SystemExit("Android APK is missing service-worker precache assets:\n" + details)

print(f"PASS: all {len(assets)} service-worker precache entries exist in {apk_path}; Arabic OCR model is packaged uncompressed.")
