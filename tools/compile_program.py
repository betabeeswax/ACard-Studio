#!/usr/bin/env python3
"""Turn an ACARD Studio issue payload into a Cardputer ADV native program."""
import json, re, sys
from pathlib import Path

SUPPORTED = {"show text", "clear screen", "wait", "draw pixel", "draw rectangle", "fill rectangle", "set text colour", "set background colour"}

def cstr(value):
    return json.dumps(str(value), ensure_ascii=True)

def number(value, key, default):
    match = re.search(r"(?:^|[,; ]+)"+re.escape(key)+r"\s*:\s*(-?\d+(?:\.\d+)?)", value, re.I)
    return int(float(match.group(1))) if match else default

def color(value, default):
    names = {"black":"0x0000","white":"0xFFFF","red":"0xF800","green":"0x07E0","blue":"0x001F","yellow":"0xFFE0","cyan":"0x07FF","magenta":"0xF81F"}
    return names.get(value.strip().lower(), default)

def main():
    if len(sys.argv) != 3:
        raise SystemExit("usage: compile_program.py issue-body.txt output-header.h")
    body = Path(sys.argv[1]).read_text(encoding="utf-8")
    match = re.search(r"```json\s*(.*?)\s*```", body, re.S)
    if not match:
        raise SystemExit("Build request is missing its JSON program block.")
    project = json.loads(match.group(1))
    blocks = project.get("blocks")
    if not isinstance(blocks, list) or not blocks:
        raise SystemExit("The project has no blocks.")
    lines = []
    fg, bg, y = "0xFFFF", "0x0000", 5
    for i, block in enumerate(blocks):
        label = str(block.get("label", "")).strip().lower()
        value = str(block.get("value", ""))
        if label not in SUPPORTED:
            raise SystemExit(f'Block {i+1} "{block.get("label", label)}" is not supported by the current native compiler yet. Remove it or use one of: {", ".join(sorted(SUPPORTED))}.')
        if label == "show text":
            lines.append(f"  display.text(4, {y}, {cstr(value)}, {fg}, {bg});")
            y = 5 if y > 105 else y + 12
        elif label == "clear screen":
            lines.append("  display.fill(0x0000);")
            y = 5
        elif label == "wait":
            seconds = number(value, "seconds", 1)
            seconds = max(0, min(seconds, 60))
            lines.append(f"  vTaskDelay(pdMS_TO_TICKS({seconds * 1000}));")
        elif label == "set text colour":
            fg = color(value, "0xFFFF")
        elif label == "set background colour":
            bg = color(value, "0x0000")
            lines.append(f"  display.fill({bg});")
        elif label == "draw pixel":
            x, py = number(value,"x",10), number(value,"y",10)
            lines.append(f"  display.pixel({max(0,min(239,x))}, {max(0,min(134,py))}, {fg});")
        elif label in ("draw rectangle", "fill rectangle"):
            x, py = number(value,"x",10), number(value,"y",10)
            w, h = number(value,"width",40), number(value,"height",20)
            x, py = max(0,min(239,x)), max(0,min(134,py))
            w, h = max(1,min(240-x,w)), max(1,min(135-py,h))
            if label == "fill rectangle":
                lines.append(f"  display.fillRect({x}, {py}, {w}, {h}, {fg});")
            else:
                lines += [f"  display.fillRect({x}, {py}, {w}, 1, {fg});",f"  display.fillRect({x}, {py+h-1}, {w}, 1, {fg});",f"  display.fillRect({x}, {py}, 1, {h}, {fg});",f"  display.fillRect({x+w-1}, {py}, 1, {h}, {fg});"]
    source = "#pragma once\n#include \"freertos/FreeRTOS.h\"\n#include \"freertos/task.h\"\nstatic void run_user_program(Display &display) {\n" + "\n".join(lines) + "\n}\n"
    Path(sys.argv[2]).write_text(source, encoding="utf-8")
    print(f"Compiled {len(blocks)} blocks ({len(lines)} native operations).")

if __name__ == "__main__":
    main()
