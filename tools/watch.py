#!/usr/bin/env python3
"""
Watches README.md (and the two page templates) and reruns rebuild.sh
whenever one of them changes — the "automatic update" for an editing
session. No dependencies (plain mtime polling), so nothing to install.

    python3 tools/watch.py            # poll every 1s (default)
    python3 tools/watch.py --every 3  # poll every 3s

Stop with Ctrl+C. It rebuilds once immediately on start, then on every
detected change; a failed build prints the error and keeps watching
(a typo in README.md won't kill the watcher).
"""
import argparse
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).parent.parent
REBUILD = ROOT / "rebuild.sh"
WATCHED = [
    ROOT / "README.md",
    ROOT / "README.en.md",
    ROOT / "README.th.md",
    ROOT / "bird.md",
    ROOT / "bird.en.md",
    ROOT / "yard.md",
    ROOT / "yard.en.md",
    ROOT / "yard_template.html",
    ROOT / "build_yard.py",
    ROOT / "build_bird.py",
    ROOT / "bird_template.html",
    ROOT / "template.html",
    ROOT / "game.html",
    ROOT / "js" / "black-sun-threads.js",
    ROOT / "js" / "black-sun-challenge.js",
    ROOT / "js" / "black-sun-profile.js",
    ROOT / "js" / "black-sun-audio.js",
    ROOT / "js" / "black-sun-world.js",
    ROOT / "js" / "black-sun.js",
    ROOT / "js" / "game-entry.js",
    ROOT / "css" / "black-sun.css",
    ROOT / "css" / "black-sun-world.css",
    ROOT / "css" / "game-entry.css",
    ROOT / "pdf" / "template.html",
    ROOT / "tools" / "manifesto.py",
    ROOT / "tools" / "build_io.py",
    ROOT / "tools" / "runtime_libraries.py",
    ROOT / "tools" / "web_glossary.py",
    ROOT / "tools" / "model_annotations.py",
    ROOT / "tools" / "reading_art.py",
    ROOT / "build.py",
]


def mtimes() -> dict:
    formal_sources = [p for p in (ROOT / "agda").rglob("*")
                      if p.is_file() and "_build" not in p.parts and "__pycache__" not in p.parts
                      and (p.suffix in {".agda", ".py", ".md", ".html", ".agda-lib", ".json"} or p.name == ".gitignore")]
    return {p: p.stat().st_mtime for p in [*WATCHED, *formal_sources, *(ROOT / "rank").glob("*.webp")] if p.exists()}


def rebuild():
    ts = time.strftime("%H:%M:%S")
    print(f"[{ts}] change detected — rebuilding...")
    result = subprocess.run(["bash", str(REBUILD)], cwd=ROOT)
    if result.returncode != 0:
        print(f"[{ts}] build failed (exit {result.returncode}) — still watching.")
    else:
        print(f"[{ts}] done.")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--every", type=float, default=1.0, help="poll interval in seconds")
    args = ap.parse_args()

    missing = [p for p in WATCHED if not p.exists()]
    for p in missing:
        print(f"note: {p} does not exist yet, will start watching once it appears")

    print(f"Watching {', '.join(str(p.relative_to(ROOT)) for p in WATCHED)}")
    print("Ctrl+C to stop.\n")

    rebuild()
    last = mtimes()

    try:
        while True:
            time.sleep(args.every)
            current = mtimes()
            if current != last:
                rebuild()
                last = current
    except KeyboardInterrupt:
        print("\nstopped.")
        sys.exit(0)


if __name__ == "__main__":
    main()
