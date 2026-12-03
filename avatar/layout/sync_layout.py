"""Sync the editable visual layout into the standalone preview."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
layout = json.loads((root / "layout/frame.json").read_text(encoding="utf8"))
if len(layout["works"]) != 2 or len(layout["questions"]) != 4:
    raise ValueError("首页模板使用两个作品入口、四张推荐问题卡")
page = root / "web/index.html"
source = page.read_text(encoding="utf8")
start = source.index("const layout=") + len("const layout=")
end = source.index(";\nconst portrait", start)
config = json.dumps(layout, ensure_ascii=False).replace("<", "\\u003c")
page.write_text(source[:start] + config + source[end:], encoding="utf8")
