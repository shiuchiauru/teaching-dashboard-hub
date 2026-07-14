#!/usr/bin/env python3
"""Validate a teaching-dashboard project without third-party packages."""

from __future__ import annotations

import argparse
import json
import re
import struct
import sys
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

RESULTS: list[dict[str, str]] = []


def add(status: str, check: str, detail: str) -> None:
    RESULTS.append({"status": status, "check": check, "detail": detail})


def jpeg_dimensions(path: Path) -> tuple[int, int] | None:
    sof_markers = {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}
    try:
        with path.open("rb") as file:
            if file.read(2) != b"\xff\xd8":
                return None
            while True:
                byte = file.read(1)
                if not byte:
                    return None
                if byte != b"\xff":
                    continue
                marker = file.read(1)
                while marker == b"\xff":
                    marker = file.read(1)
                if not marker:
                    return None
                marker_value = marker[0]
                if marker_value in {0xD8, 0xD9}:
                    continue
                size_bytes = file.read(2)
                if len(size_bytes) != 2:
                    return None
                segment_size = struct.unpack(">H", size_bytes)[0]
                if segment_size < 2:
                    return None
                if marker_value in sof_markers:
                    data = file.read(5)
                    if len(data) != 5:
                        return None
                    height, width = struct.unpack(">HH", data[1:5])
                    return width, height
                file.seek(segment_size - 2, 1)
    except OSError:
        return None


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig")


def check_project(root: Path, allow_database: bool) -> None:
    registry_path = root / "dashboards.json"
    if not registry_path.is_file():
        add("FAIL", "駕駛艙清單", "缺少 dashboards.json")
        return

    try:
        dashboards = json.loads(read_text(registry_path))
    except (OSError, json.JSONDecodeError) as error:
        add("FAIL", "駕駛艙清單", f"dashboards.json 無法解析：{error}")
        return

    if not isinstance(dashboards, list) or not dashboards:
        add("FAIL", "駕駛艙清單", "dashboards.json 必須是非空陣列")
        return
    add("PASS", "駕駛艙清單", f"已讀取 {len(dashboards)} 個項目")

    code_texts: list[str] = []
    for entry in dashboards:
        if not isinstance(entry, dict):
            add("FAIL", "駕駛艙項目", "清單內含非物件項目")
            continue
        missing = [key for key in ("id", "title", "route", "status") if not entry.get(key)]
        if missing:
            add("FAIL", "駕駛艙欄位", f"缺少欄位：{', '.join(missing)}")
            continue

        dashboard_id = str(entry["id"])
        if not re.fullmatch(r"[a-z0-9-]+", dashboard_id):
            add("FAIL", "單元代號", f"{dashboard_id} 只能使用小寫英文、數字與連字號")

        route = str(entry["route"]).strip("/")
        page_path = root / "app" / Path(route) / "page.tsx"
        asset_root = root / "public" / "dashboards" / dashboard_id
        if not page_path.is_file():
            add("FAIL", "駕駛艙頁面", f"缺少 {page_path.relative_to(root)}")
            continue
        if not asset_root.is_dir():
            add("FAIL", "單元素材", f"缺少 {asset_root.relative_to(root)}")
            continue
        add("PASS", "頁面與素材", dashboard_id)

        page_text = read_text(page_path)
        code_texts.append(page_text)
        question_blocks = re.findall(r"questions\s*:\s*\[(.*?)\]\s*,\s*teacherTip", page_text, re.S)
        if not question_blocks:
            add("FAIL", "形成性評量", f"{dashboard_id} 找不到 questions 區塊")
        for index, block in enumerate(question_blocks, start=1):
            levels = re.findall(r"level\s*:\s*[\"']([^\"']+)[\"']", block)
            if not 1 <= len(levels) <= 3:
                add("FAIL", "評量題數", f"{dashboard_id} 第 {index} 個重點有 {len(levels)} 題，應為 1～3 題")
            elif any(level not in {"記憶", "理解"} for level in levels):
                add("FAIL", "認知層次", f"{dashboard_id} 第 {index} 個重點含非記憶／理解層次")
            else:
                add("PASS", "評量規格", f"{dashboard_id} 第 {index} 個重點：{len(levels)} 題（{'、'.join(levels)}）")

        youtube_url = str(entry.get("youtubeUrl", "")).strip()
        if not youtube_url:
            forbidden = [token for token in ("youtube-settings", "youtube-url", "saveYoutube", "youtubeDraft", "youtube-nocookie.com/embed") if token in page_text]
            if forbidden:
                add("FAIL", "YouTube 預留區", f"無網址時仍含功能：{', '.join(forbidden)}")
            elif "等待網址" not in page_text:
                add("WARN", "YouTube 預留區", f"{dashboard_id} 未找到等待網址提示")
            else:
                add("PASS", "YouTube 預留區", f"{dashboard_id} 未載入播放器或儲存功能")

        for folder_name in ("slides", "infographics"):
            folder = asset_root / folder_name
            images = sorted(folder.glob("*.jpg")) + sorted(folder.glob("*.jpeg"))
            if not images:
                add("FAIL", "圖片素材", f"{dashboard_id}/{folder_name} 沒有 JPG")
                continue
            invalid: list[str] = []
            for image in images:
                dimensions = jpeg_dimensions(image)
                if dimensions != (1920, 1080):
                    invalid.append(f"{image.name}={dimensions}")
            if invalid:
                add("FAIL", "圖片尺寸", f"{dashboard_id}/{folder_name}：{'; '.join(invalid)}")
            else:
                add("PASS", "圖片尺寸", f"{dashboard_id}/{folder_name} 共 {len(images)} 張，均為 1920 × 1080")

    source_files = list((root / "app").rglob("*.tsx")) + list((root / "app").rglob("*.css"))
    all_code = "\n".join(read_text(path) for path in source_files if path.is_file())
    if "/media/" in all_code or "public/media" in all_code:
        add("FAIL", "素材路徑", "仍使用共用 media 路徑")
    else:
        add("PASS", "素材路徑", "使用單元專屬路徑")

    css_path = root / "app" / "globals.css"
    if css_path.is_file():
        css = re.sub(r"\s+", "", read_text(css_path))
        has_tablet = "max-width:1024px" in css or "max-width:1024" in css
        has_small = any(token in css for token in ("max-width:768px", "max-width:760px", "max-width:767px"))
        has_touch = "44px" in css
        if has_tablet and has_small and has_touch:
            add("PASS", "平板響應式", "含平板、窄版與 44 px 觸控規格")
        else:
            add("FAIL", "平板響應式", f"tablet={has_tablet}, small={has_small}, touch44={has_touch}")
    else:
        add("FAIL", "平板響應式", "缺少 app/globals.css")

    next_configs = [root / "next.config.ts", root / "next.config.js", root / "next.config.mjs"]
    next_config = next((path for path in next_configs if path.is_file()), None)
    if next_config and 'output: "export"' in read_text(next_config):
        add("PASS", "靜態部署", "Next.js 已設定 output: export")
    else:
        add("FAIL", "靜態部署", "缺少 Next.js 靜態輸出設定")

    workflow = root / ".github" / "workflows" / "deploy-pages.yml"
    add("PASS" if workflow.is_file() else "FAIL", "GitHub Pages", "已找到部署流程" if workflow.is_file() else "缺少 deploy-pages.yml")
    record = root / "GitHub上傳紀錄.md"
    add("PASS" if record.is_file() else "FAIL", "上傳紀錄", "已找到 GitHub上傳紀錄.md" if record.is_file() else "缺少 GitHub上傳紀錄.md")

    package_path = root / "package.json"
    if package_path.is_file() and not allow_database:
        try:
            package = json.loads(read_text(package_path))
            deps = set(package.get("dependencies", {})) | set(package.get("devDependencies", {}))
            database_packages = sorted(deps & {"prisma", "@prisma/client", "firebase", "@supabase/supabase-js"})
            if database_packages:
                add("WARN", "資料庫", f"偵測到資料庫套件：{', '.join(database_packages)}")
            else:
                add("PASS", "資料庫", "未加入資料庫套件")
        except json.JSONDecodeError as error:
            add("FAIL", "package.json", f"無法解析：{error}")

    large_files = [path for path in (root / "public").rglob("*") if path.is_file() and path.stat().st_size > 50 * 1024 * 1024]
    if large_files:
        detail = "; ".join(f"{path.relative_to(root)}={path.stat().st_size / 1024 / 1024:.1f} MB" for path in large_files)
        add("WARN", "大型檔案", detail)
    else:
        add("PASS", "大型檔案", "公開素材皆不超過 50 MB")


def print_table() -> None:
    widths = {"status": 6, "check": 14}
    print(f"{'狀態':<6} {'檢查項目':<14} 詳細結果")
    print("-" * 88)
    for result in RESULTS:
        print(f"{result['status']:<6} {result['check']:<14} {result['detail']}")
    failures = sum(result["status"] == "FAIL" for result in RESULTS)
    warnings = sum(result["status"] == "WARN" for result in RESULTS)
    passes = sum(result["status"] == "PASS" for result in RESULTS)
    print("-" * 88)
    print(f"PASS={passes}  WARN={warnings}  FAIL={failures}")


def main() -> int:
    parser = argparse.ArgumentParser(description="驗證教學駕駛艙專案規格")
    parser.add_argument("project_root", type=Path)
    parser.add_argument("--json", action="store_true", dest="as_json")
    parser.add_argument("--allow-database", action="store_true")
    args = parser.parse_args()
    root = args.project_root.expanduser().resolve()
    if not root.is_dir():
        print(f"找不到專案資料夾：{root}", file=sys.stderr)
        return 2
    check_project(root, args.allow_database)
    if args.as_json:
        print(json.dumps(RESULTS, ensure_ascii=False, indent=2))
    else:
        print_table()
    return 1 if any(result["status"] == "FAIL" for result in RESULTS) else 0


if __name__ == "__main__":
    raise SystemExit(main())