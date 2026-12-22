import subprocess

root = r"G:\workspeace\dhg508-workspace"
os_dir = root + r"\508-coursework"
for args in (
    ["git", "add", "-A"],
    ["git", "commit", "-m", "Week 02: Yuan Chonghuan execution answer, OCR project, two primary sources"],
    ["git", "push", "origin", "main"],
):
    r = subprocess.run(args, capture_output=True, cwd=os_dir, timeout=300)
    print(args[1], "rc", r.returncode)
    if r.returncode != 0:
        print(r.stderr.decode("utf-8", "ignore")[-500:])
        break
print(subprocess.run(["git", "log", "--oneline", "-1"], capture_output=True, cwd=os_dir).stdout.decode("utf-8", "ignore"))
print(subprocess.run(["git", "status", "--short"], capture_output=True, cwd=os_dir).stdout.decode("utf-8", "ignore")[:300])
