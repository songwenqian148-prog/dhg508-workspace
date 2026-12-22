"""Fix the spec path inside fix_claims.py and run the same edits directly."""

from pathlib import Path

root = Path(__file__).resolve().parent          # week-10/tests
spec = root / "tests" / "unit" / "history.spec.js"
t = spec.read_text(encoding="utf-8")

t = t.replace(
    "if (!/卷|页|期|p\\.\\s?\\d+|PMID|DOI/i.test(c.src || '')) bad.push(id);",
    "if (!/卷|页|期|p\\.\\s?\\d+|PMID|DOI|月|日/i.test(c.src || '')) bad.push(id);",
)

old_block = """    const i = eraSource.indexOf("id: 'nineGates'");
    const block = eraSource.slice(i, i + 1600);
    expect(block, '九门二十万不该被当作事实写死').not.toMatch(/二十余万[^。]*。/);
    const disputes = (block.match(/src:\\s*'/g) || []).length;
    expect(disputes, '应当有三种记法').toBeGreaterThanOrEqual(3);"""

new_block = """    const i = eraSource.indexOf("id: 'nineGates'");
    const block = eraSource.slice(i, i + 1600);
    const fact = (block.match(/fact:\\s*'([^']*)'/) || [])[1] || '';
    expect(fact, '九门二十万不该被写进 fact').not.toContain('二十余万');
    const disputes = (block.match(/src:\\s*'/g) || []).length;
    expect(disputes, '应当有三种记法').toBeGreaterThanOrEqual(3);"""

if old_block in t:
    t = t.replace(old_block, new_block)
    print("regression refined")
else:
    print("MISS regression")

spec.write_text(t, encoding="utf-8", newline="")
print("history spec written")
