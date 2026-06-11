#!/usr/bin/env python3
"""Extract full CSS rule blocks for given selectors from the Webflow export.
Usage: python3 cssgrep.py <selector> [<selector> ...]
Matches any rule whose selector list contains the token as a whole class/word.
Also reports which @media block (if any) each rule lives in.
"""
import re, sys, os

CSS = os.path.join(os.path.dirname(__file__), "..", "..", "webflow-export", "css", "skael-test.webflow.css")

def tokenize(css):
    """Yield (context, selector, body, start) for each rule, tracking @media context."""
    i = 0
    n = len(css)
    media_stack = []
    out = []
    while i < n:
        # skip comments
        if css[i:i+2] == "/*":
            j = css.find("*/", i+2)
            i = j+2 if j != -1 else n
            continue
        # at-rule
        if css[i] == "@":
            # read until { or ;
            j = i
            while j < n and css[j] not in "{;":
                j += 1
            prelude = css[i:j].strip()
            if j < n and css[j] == "{":
                if prelude.startswith("@media") or prelude.startswith("@supports"):
                    media_stack.append((prelude, j+1))
                    i = j+1
                    continue
                else:
                    # at-rule with block (keyframes etc) -> skip balanced
                    depth = 1; k = j+1
                    while k < n and depth:
                        if css[k] == "{": depth += 1
                        elif css[k] == "}": depth -= 1
                        k += 1
                    i = k
                    continue
            else:
                i = j+1
                continue
        if css[i] == "}":
            if media_stack:
                media_stack.pop()
            i += 1
            continue
        # ordinary rule: read selector up to {
        j = i
        while j < n and css[j] not in "{}":
            if css[j:j+2] == "/*":
                e = css.find("*/", j+2); j = e+2 if e!=-1 else n; continue
            j += 1
        if j >= n: break
        if css[j] == "}":
            i = j+1; continue
        selector = css[i:j].strip()
        depth = 1; k = j+1
        while k < n and depth:
            if css[k] == "{": depth += 1
            elif css[k] == "}": depth -= 1
            k += 1
        body = css[j+1:k-1].strip()
        ctx = media_stack[-1][0] if media_stack else ""
        out.append((ctx, selector, body))
        i = k
    return out

def main():
    sels = sys.argv[1:]
    with open(CSS, encoding="utf-8") as f:
        css = f.read()
    rules = tokenize(css)
    for token in sels:
        pat = re.compile(r'(^|[\s,.>+~:#\(])'+re.escape(token)+r'($|[\s,.>+~:{\)\[])')
        print(f"\n########## selector token: {token} ##########")
        found = False
        for ctx, selector, body in rules:
            # match against each comma-part
            if any(pat.search(part) for part in selector.split(",")):
                found = True
                head = f"[{ctx}] " if ctx else ""
                print(f"{head}{selector} {{")
                for line in body.split(";"):
                    line = line.strip()
                    if line:
                        print(f"  {line};")
                print("}")
        if not found:
            print("  (no rule found)")

if __name__ == "__main__":
    main()
