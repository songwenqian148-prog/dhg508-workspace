import subprocess
import time

root = r"G:\workspeace\dhg508-workspace"
sub = root + r"\508-coursework\week-03\extinction-db"

for d in (sub, root):
    ok = False
    for i in range(5):
        r = subprocess.run(["git", "-c", "http.proxy=", "-c", "https.proxy=", "push", "origin", "main"],
                           cwd=d, capture_output=True, timeout=300)
        out = (r.stdout + r.stderr).decode("utf-8", "ignore").strip().splitlines()
        print(d, "try", i, "rc", r.returncode, out[-1] if out else "")
        if r.returncode == 0:
            ok = True
            break
        time.sleep(2)
    print("OK" if ok else "FAILED", d)
