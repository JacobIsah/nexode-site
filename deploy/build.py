# Packs src/ into one gzip bundle: repeated [u16 name_len][name][u32 data_len][data].
import gzip, struct, os, hashlib, sys
root = "src"; out = bytearray()
files = sorted([f for f in os.listdir(root) if f.endswith(".js")]) + ["assets/" + f for f in sorted(os.listdir(root + "/assets"))]
for f in files:
    data = open(os.path.join(root, f), "rb").read(); name = f.encode()
    out += struct.pack(">H", len(name)) + name + struct.pack(">I", len(data)) + data
gz = gzip.compress(bytes(out), 9)
size = int(sys.argv[1]) if len(sys.argv) > 1 else len(gz)
parts = [gz[i:i+size] for i in range(0, len(gz), size)]
for old in [f for f in os.listdir("deploy") if f.startswith("bundle.")]: os.remove("deploy/" + old)
for i, p in enumerate(parts):
    open(f"deploy/bundle.{i}", "wb").write(p)
    print(f"deploy/bundle.{i}", len(p), hashlib.sha256(p).hexdigest())
print("files", len(files), "raw", len(out), "gz", len(gz), "sha", hashlib.sha256(gz).hexdigest())
