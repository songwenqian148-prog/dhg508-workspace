import subprocess

os_dir = r"G:\workspeace\dhg508-workspace\508-coursework"
r = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, cwd=os_dir)
root = r.stdout.decode("utf-8", "ignore").strip()
print("toplevel:", root)

r = subprocess.run(["git", "show", "--stat", "--oneline", "HEAD"], capture_output=True, cwd=root)
out = r.stdout.decode("utf-8", "ignore")
print(out[-700:])

# largest blobs in the commit
r = subprocess.run(["git", "ls-tree", "-r", "-l", "HEAD"], capture_output=True, cwd=root)
rows = []
for line in r.stdout.decode("utf-8", "ignore").splitlines():
    parts = line.split(None, 4)
    if len(parts) == 5 and parts[3].isdigit():
        rows.append((int(parts[3]), parts[4]))
rows.sort(reverse=True)
print("largest tracked:")
for s, f in rows[:10]:
    print(f"  {s/1024:.0f} KB  {f}")
print("total tracked MB:", round(sum(s for s, _ in rows) / 1024 / 1024, 1))

# push
r = subprocess.run(["git", "push", "origin", "main"], capture_output=True, cwd=root, timeout=300)
print("push rc", r.returncode)
print(r.stderr.decode("utf-8", "ignore")[-800:])
print(r.stdout.decode("utf-8", "ignore")[-400:])
