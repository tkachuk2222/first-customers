"""Check this repository's portable skill packages without network access."""

import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def read(path):
    return path.read_text(encoding="utf-8")


def check_claude_plugin(folders):
    plugin = ROOT / "plugins/first-customers"
    manifest = json.loads(read(plugin / ".claude-plugin/plugin.json"))
    listing, = json.loads(read(ROOT / ".claude-plugin/marketplace.json"))["plugins"]
    require(listing["name"] == manifest["name"] == "first-customers", "Check plugin name")
    require((ROOT / listing["source"]).resolve() == plugin, "Check marketplace source")
    require(read(plugin / "LICENSE") == read(ROOT / "LICENSE"), "Check plugin license")
    expected = folders - {"sdrautopilot"}
    files = {"README.md", "PRIVACY.md", "LICENSE", ".claude-plugin/plugin.json",
             ".claude-plugin/icon.png"} | {f"skills/{name}/SKILL.md" for name in expected}
    actual = {p.relative_to(plugin).as_posix() for p in plugin.rglob("*") if p.is_file()}
    require(actual == files, f"Unexpected changes to plugin contents: {actual ^ files}")
    require(manifest["icon"] == "./.claude-plugin/icon.png", "Check icon path")
    for name in expected:
        path = f"skills/{name}/SKILL.md"
        doc = read(plugin / path)
        require(f"\nname: {name}\n" in doc, f"Check plugin skill {name}")
        require("https://" not in doc and "mcp" not in doc.lower(), f"Check external links in {name}")
        if name in {"find-buying-signals", "sdr-autopilot"}:
            require("explicitly request" in doc, f"Check web research consent in {name}")
        else:
            require(doc == read(ROOT / path), f"Sync packaged copy of {name}")


def main():
    grouped = json.loads(read(ROOT / "skills.sh.json"))["groupings"]
    names = [name for group in grouped for name in group["skills"]]
    folders = {p.name for p in (ROOT / "skills").iterdir() if p.is_dir()}
    require(len(names) == len(folders) and set(names) == folders, "Check skills.sh groups")
    require("sdr-autopilot" in folders, "Missing main skill")
    readme = read(ROOT / "README.md")
    require("npx skills add tkachuk2222/first-customers --skill sdr-autopilot\n" in readme, "Check the main install command")
    for name in sorted(folders):
        folder = ROOT / "skills" / name
        skill = read(folder / "SKILL.md")
        header, sep, body = skill.partition("\n---\n")
        require(header.startswith("---\n") and sep and body.strip(), f"{name}: missing instructions")
        # This project uses one plain line per field in its small frontmatter block.
        fields = dict(line.split(": ", 1) for line in header.splitlines()[1:] if line.strip())
        require(fields.get("name") == name and fields.get("description"), f"{name}: check metadata")
        require(f"(skills/{name}/SKILL.md)" in readme, f"{name}: missing README link")
        ui = read(folder / "agents" / "openai.yaml")
        require(f"${name} " in ui, f"{name}: check suggested prompt")

    for path in ROOT.rglob("*.md"):
        if any(part in {".git", "node_modules"} for part in path.relative_to(ROOT).parts):
            continue
        for href in re.findall(r"\]\(([^)\s]+)\)", read(path)):
            url = urlsplit(href)
            if url.scheme:
                require(url.scheme == "https" and url.hostname, f"{path}: expected HTTPS")
            elif url.path:
                target = (path.parent / url.path).resolve()
                require(target.is_relative_to(ROOT) and target.is_file(), f"{path}: missing {href}")
                if path.name == "SKILL.md":
                    require(target.is_relative_to(path.parent), f"{path}: external file dependency")

    remote, = json.loads(read(ROOT / "server.json"))["remotes"]
    require(remote["type"] == "streamable-http", "Check MCP transport")
    commands = (
        f"claude mcp add --transport http sdr-autopilot {remote['url']}",
        f"codex mcp add sdr-autopilot --url {remote['url']}",
    )
    guide = "skills/sdrautopilot/SKILL.md"
    for path, doc in (("README.md", readme), (guide, read(ROOT / guide))):
        for command in commands:
            require(f"```sh\n{command}\n```" in doc, f"{path}: expected shell example for {command}")
        for step in ("`/mcp`", "`codex mcp login sdr-autopilot`"):
            require(step in doc, f"{path}: missing {step}")
    check_claude_plugin(folders)
    print(f"Checked {len(names)} skill packages, Claude plugin, documentation links and MCP metadata.")


if __name__ == "__main__":
    main()
