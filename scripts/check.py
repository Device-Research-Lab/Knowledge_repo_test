"""Validate the public file list, evidence records and relative links."""
import json
import re
import sys
from datetime import date
from pathlib import Path


def canonical(value):
    value = re.sub(r'^(?:https?://(?:dx\.)?doi.org/|doi:|https?://arxiv.org/abs/|arxiv:)', '', value.strip().lower()).strip()
    return re.sub(r'v\d+$', '', value) if re.fullmatch(r'\d{4}\.\d{4,5}v\d+', value) else value


def lookup(root, identifier, version):
    for path in sorted((root / 'sources').glob('*.json')):
        record = json.loads(path.read_text())
        if canonical(record['identifier']) == canonical(identifier):
            return 'unchanged' if record['version'] == version else 'review'
    return 'new'


def check(root):
    wiki = root / 'wiki'
    pages = {'index.md', 'log.md'}
    ids = set()
    for path in sorted((root / 'sources').glob('*.json')):
        row = json.loads(path.read_text())
        for field in 'identifier version title authors year status full_text retrieved'.split():
            if not row.get(field):
                raise ValueError(f'{path}: missing {field}')
        date.fromisoformat(row['retrieved'])
        key = canonical(row['identifier'])
        if not key or key in ids:
            raise ValueError(f'{path}: duplicate or empty identifier')
        ids.add(key)
        name = f'papers/{path.stem}.md'
        pages.add(name)
        body = (wiki / name).read_text()
        if not re.fullmatch(r'https://[^/\s]+/\S+', row['full_text']) or f"({row['full_text']})" not in body or row['identifier'] not in body:
            raise ValueError(f'{name}: check identifier and full text URL')

    pages.update(str(p.relative_to(wiki)) for p in (wiki/'concepts').glob('*.md'))
    for path in wiki.rglob('*'):
        if path.is_symlink() or (path.is_file() and str(path.relative_to(wiki)) not in pages):
            raise ValueError(f'unexpected public file {path}')
    links = {}
    for name in pages:
        path = wiki / name
        body = path.read_text()
        if not re.fullmatch(r'(?:papers/|concepts/)?[a-z0-9-]+\.md', name) or re.search(r'^draft:\s*true', body, re.M | re.I):
            raise ValueError(f'invalid public page {name}')
        links[name] = set()
        for target in re.findall(r'\]\(([^)]*)\)', body):
            if target.startswith('https://'):
                continue
            dest = (path.parent / target.split('#')[0]).resolve().relative_to(wiki.resolve()).as_posix()
            if dest not in pages:
                raise ValueError(f'{name}: broken link {target}')
            links[name].add(dest)
    for name in pages - {'index.md'}:
        if name not in links['index.md']:
            raise ValueError(f'index missing {name}')
        if name.startswith('papers/') and not any(c.startswith('concepts/') and name in links[c] for c in links[name]):
            raise ValueError(f'{name}: missing mutual concept link')
    print(f'{len(pages)} pages, {len(ids)} sources verified')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    check(root)
    if len(sys.argv) > 1:
        print(lookup(root, *sys.argv[1:]))
