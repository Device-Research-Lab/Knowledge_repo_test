import json
import shutil
import tempfile
import unittest
from pathlib import Path
from check import check, lookup


class Validation(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for folder in ('wiki', 'sources'):
            shutil.copytree(Path(__file__).resolve().parents[1]/folder, self.root/folder)
        self.source = self.root/'sources/umap.json'
        self.data = json.loads(self.source.read_text())

    def test_link(self):
        with (self.root/'wiki/index.md').open('a') as f:
            f.write('[missing](missing.md)')
        with self.assertRaisesRegex(ValueError, 'broken link'):
            check(self.root)

    def test_duplicate(self):
        self.data['identifier'] = 'https://doi.org/' + self.data['identifier'].upper()
        self.source.with_name('zz.json').write_text(json.dumps(self.data))
        with self.assertRaisesRegex(ValueError, 'duplicate'):
            check(self.root)

    def test_url(self):
        del self.data['full_text']
        self.source.write_text(json.dumps(self.data))
        with self.assertRaisesRegex(ValueError, 'missing full_text'):
            check(self.root)

    def test_repeat(self):
        def snapshot():
            return {p:p.read_bytes() for p in self.root.rglob('*') if p.is_file()}
        before = snapshot()
        for _ in range(2):
            self.assertEqual(lookup(self.root, 'doi:10.21105/JOSS.00861', 'Version of record'), 'unchanged')
        self.assertEqual(before, snapshot())


if __name__ == '__main__':
    unittest.main()
