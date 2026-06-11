import re,sys,os
CSS=os.path.join("..","..","webflow-export","css","skael-test.webflow.css")
css=open(CSS,encoding="utf-8").read()
# split top-level @media blocks by scanning
def find_media(css):
    res=[]
    for m in re.finditer(r'@media[^{]*\{',css):
        start=m.end(); depth=1; i=start
        while i<len(css) and depth:
            if css[i]=='{':depth+=1
            elif css[i]=='}':depth-=1
            i+=1
        res.append((m.group(0).strip(),css[start:i-1]))
    return res
def rules_for(body,token):
    out=[]
    pat=re.compile(r'(^|[\s,.>+~:#])'+re.escape(token)+r'($|[\s,.>+~:{\)\[])')
    for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',body):
        sel=m.group(1).strip()
        if any(pat.search(p) for p in sel.split(',')):
            out.append((sel,m.group(2).strip()))
    return out
tokens=sys.argv[1:]
for label,body in find_media(css):
    printed=False
    for t in tokens:
        for sel,b in rules_for(body,t):
            if not printed:
                print(f"\n===== {label} =====");printed=True
            print(f"{sel} {{")
            for d in b.split(';'):
                d=d.strip()
                if d:print(f"  {d};")
            print("}")
