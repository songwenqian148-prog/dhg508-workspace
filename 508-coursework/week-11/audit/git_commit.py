import os
import subprocess
import sys

os.chdir(r"G:\workspeace\dhg508-workspace\508-coursework")
r = subprocess.run(["git", "diff", "--cached", "--name-only", "-z"], capture_output=True)
files = [f for f in r.stdout.decode("utf-8").split("\0") if f]
print("staged:", len(files))
print("env staged:", [f for f in files if f.endswith(".env") or "/.env" in f])
sizes = [(os.path.getsize(f), f) for f in files if os.path.exists(f)]
print("total MB:", round(sum(s for s, _ in sizes) / 1024 / 1024, 1))
for s, f in sorted(sizes, reverse=True)[:8]:
    print(round(s / 1024), "KB", f)

r = subprocess.run(
    ["git", "commit", "-m",
     "Final submission: Louxiang Chronicles (1640 chapter), week-9/10 work, week-11 design paper"],
    capture_output=True)
print(r.stdout.decode("utf-8", "ignore")[-600:])
print(r.stderr.decode("utf-8", "ignore")[-300:])
print("commit rc", r.returncode)
