# Builds a text patch (old -> new snippets) for the src/*.js files changed since a git ref.
# Used when deploying from a session that can reach the Cloudflare API but not run wrangler:
# the patch is applied to the live Worker's modules and every patched file's SHA-256 must
# equal the local file's before anything is uploaded.
# Usage: python3 deploy/patch.py [REF]   (REF defaults to HEAD) -> writes deploy/patch.json
import difflib, hashlib, json, subprocess, sys

ref = sys.argv[1] if len(sys.argv) > 1 else "HEAD"
changed = subprocess.run(["git", "diff", "--name-only", ref, "--", "src/"], capture_output=True, text=True, check=True).stdout.split()
P, NEW = [], {}
for path in changed:
    if not path.endswith(".js"):
        sys.exit(f"binary/asset change in {path}: use a full deploy (wrangler) instead")
    old = subprocess.run(["git", "show", f"{ref}:{path}"], capture_output=True, text=True, check=True).stdout
    new = open(path).read()
    name = path.split("/", 1)[1]
    NEW[name] = hashlib.sha256(new.encode()).hexdigest()
    a, b = old.splitlines(keepends=True), new.splitlines(keepends=True)
    hunks = [op for op in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if op[0] != "equal"]
    for tag, i1, i2, j1, j2 in reversed(hunks):  # apply bottom-up so earlier snippets stay valid
        ctx = 0
        while True:
            s, e = max(0, i1 - ctx), min(len(a), i2 + ctx)
            o = "".join(a[s:e])
            if o and old.count(o) == 1:
                break
            ctx += 1
        n = "".join(a[s:i1]) + "".join(b[j1:j2]) + "".join(a[i2:e])
        P.append([name, o, n])
    # verify locally
    t = old
    for nm, o, n in P:
        if nm == name:
            assert t.count(o) == 1, (name, o[:80]); t = t.replace(o, n)
    assert t == new, f"patch for {name} does not reproduce the file"
json.dump({"P": P, "NEW": NEW}, open("deploy/patch.json", "w"))
print(f"{len(P)} snippets in {len(NEW)} files, {len(json.dumps({'P': P, 'NEW': NEW}))} bytes -> deploy/patch.json")
