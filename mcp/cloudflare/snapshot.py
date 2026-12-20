"""Capture the tracked wiki notes and source records from a selected commit."""
import argparse
import json
import re
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("revision", nargs="?", default="HEAD")
args = parser.parse_args()
root = Path(__file__).resolve().parents[2]


def git(*arguments: str) -> str:
    return subprocess.check_output(
        ["git", "-C", str(root), *arguments], encoding="utf-8"
    )


commit = git("rev-parse", "--verify", f"{args.revision}^{{commit}}").strip()
pages = {}
sources = {}
for entry in git("ls-tree", "-rz", commit, "--", "wiki", "sources").split("\0"):
    if not entry:
        continue
    metadata, path = entry.split("\t", 1)
    mode, kind, blob = metadata.split()
    if mode != "100644" or kind != "blob":
        raise ValueError(f"Expected regular tracked file: {path}")
    if re.fullmatch(r"wiki/(?:(?:papers|concepts)/)?[a-z0-9-]+\.md", path):
        markdown = git("cat-file", "blob", blob)
        if re.search(r"^draft:\s*true", markdown, re.MULTILINE | re.IGNORECASE):
            raise ValueError(f"Draft page: {path}")
        pages[path] = markdown
    elif re.fullmatch(r"sources/[a-z0-9-]+\.json", path):
        sources[path] = json.loads(git("cat-file", "blob", blob))
    else:
        raise ValueError(f"Unexpected snapshot file: {path}")

if "wiki/index.md" not in pages or not sources:
    raise ValueError("The snapshot needs a wiki index and source records.")
output = Path(__file__).with_name(".generated") / "snapshot.mjs"
output.parent.mkdir(exist_ok=True)
output.write_text(
    "export default "
    + json.dumps({"commit": commit, "pages": pages, "sources": sources}, ensure_ascii=False)
    + ";\n",
    encoding="utf-8",
)
print(f"{commit}: {len(pages)} pages and {len(sources)} source records")
