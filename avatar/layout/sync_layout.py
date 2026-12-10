"""Sync public dialogue data and the editable layout into the static pages."""
import hashlib
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
repository = root.parent

def read(path):
    return (root / path).read_text(encoding="utf-8")

def encoded(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")

def replace_section(source, start_marker, end_marker, content):
    start = source.index(start_marker) + len(start_marker)
    end = source.index(end_marker, start)
    return source[:start] + "\n" + content.strip() + "\n" + source[end:]

layout = json.loads(read("layout/frame.json"))
if len(layout["works"]) != 1 or len(layout["questions"]) != 4:
    raise ValueError("首页模板使用一个作品入口、四张推荐问题卡")

data = (
    "const dialogueCards=" + encoded(json.loads(read("knowledge/cards.json"))) + ";\n"
    "const dialogueAliases=" + encoded(json.loads(read("knowledge/aliases.json"))) + ";\n"
    + read("evals/router.js")
)
pages = [root / "web/index.html"]
pages.extend(
    repository / path
    for path in ("docs/avatar/index.html", "docs/avatar/trade/index.html")
    if (repository / path).is_file()
)

public_resume = repository / "docs/avatar/resume.html"
resume_version = hashlib.sha256(public_resume.read_bytes()).hexdigest()[:10] if public_resume.is_file() else None

def sync_resume_link(source):
    if not resume_version:
        return source
    return re.sub(
        r'(id="resumeEntry" href="(?:\./|\.\./)resume\.html)(?:\?v=[^"]+)?(")',
        lambda match: f"{match[1]}?v={resume_version}{match[2]}",
        source,
    )

for page in pages:
    source = page.read_text(encoding="utf-8")
    if page.parent.name != "trade":
        source = replace_section(source, "/* paper styles */", "/* end paper styles */", read("layout/paper.css"))
        start = source.index("const layout=") + len("const layout=")
        end = source.index(";\nconst portrait", start)
        source = source[:start] + encoded(layout) + source[end:]
    source = replace_section(source, "/* dialogue styles */", "/* end dialogue styles */", read("web/chat.css"))
    source = replace_section(source, "// dialogue data", "// end dialogue data", data)
    source = replace_section(source, "// dialogue UI", "// end dialogue UI", read("web/chat.js"))
    page.write_text(sync_resume_link(source), encoding="utf-8")

catalog = repository / "docs/avatar/works/index.html"
if catalog.is_file():
    source = catalog.read_text(encoding="utf-8")
    source = replace_section(source, "/* paper styles */", "/* end paper styles */", read("layout/paper.css"))
    catalog.write_text(sync_resume_link(source), encoding="utf-8")
