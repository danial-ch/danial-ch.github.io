#!/usr/bin/env python3
"""Validate this static site using only Python's standard library."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
        'meta', 'param', 'source', 'track', 'wbr'}


class Element:
    def __init__(self, tag='', attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []

    def find(self, tag=None, cls=None):
        for child in self.children:
            if isinstance(child, Element):
                if ((tag is None or child.tag == tag) and
                        (cls is None or cls in child.attrs.get('class', '').split())):
                    yield child
                yield from child.find(tag, cls)

    def text(self):
        return ' '.join(' '.join(c.text() if isinstance(c, Element) else c
                                 for c in self.children).split())


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.root, self.stack, self.refs, self.ids = Element(), [], [], []
        self.stack = [self.root]
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        node = Element(tag, attrs)
        self.stack[-1].children.append(node)
        if node.attrs.get('id'):
            self.ids.append(node.attrs['id'])
        for attr in ('href', 'src', 'poster'):
            if node.attrs.get(attr):
                self.refs.append(node.attrs[attr])
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.stack.pop()

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def first(node, tag=None, cls=None):
    return next(node.find(tag, cls), None)


def tags(node):
    group = first(node, cls='study-tags')
    return [e.text() for e in group.find('li')] if group else []


def main():
    pages = {p: Page(p) for p in [ROOT / 'index.html', *sorted((ROOT / 'projects').rglob('*.html'))]}
    errors, targets = [], set()
    for path, page in pages.items():
        name = path.relative_to(ROOT)
        if not first(page.root, 'title') or len(list(page.root.find('h1'))) != 1:
            errors.append(f'{name}: expected a title and exactly one h1')
        for ident, count in Counter(page.ids).items():
            if count > 1:
                errors.append(f'{name}: duplicate id {ident}')
        for ref in page.refs:
            url = urlsplit(ref)
            if url.scheme or url.netloc:
                continue
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if target.is_dir():
                target /= 'index.html'
            targets.add(target)
            if not target.is_file():
                errors.append(f'{name}: missing target {ref}')
            elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                errors.append(f'{name}: missing anchor {ref}')
        for image in page.root.find('img'):
            if 'alt' not in image.attrs:
                errors.append(f'{name}: image missing alt attribute')
    # Dedicated project pages own the shared titles, descriptions, tags, and overview images.
    appearances = 0
    for path in (ROOT / 'index.html', ROOT / 'projects/index.html'):
        for card in pages[path].root.find('article'):
            classes = card.attrs.get('class', '').split()
            if not set(classes) & {'research-bubble', 'selected-slide', 'project-index-card'}:
                continue
            heading = next((e for e in card.find() if e.tag in ('h2', 'h3')), None)
            link = first(heading, 'a') if heading else None
            if not link:
                continue
            target = (path.parent / link.attrs.get('href', '')).resolve()
            if target not in pages or target == ROOT / 'projects/index.html':
                continue
            detail = pages[target].root
            intro = first(detail, cls='case-intro-grid')
            if not intro:
                continue
            if heading.text() != first(detail, 'h1').text():
                errors.append(f'{path.relative_to(ROOT)}: stale title for {target.parent.name}')
            if tags(card) != tags(intro):
                errors.append(f'{path.relative_to(ROOT)}: stale tags for {target.parent.name}')
            # Account for indentation whitespace before the intro's text column.
            column = next((e for e in intro.children if isinstance(e, Element)), None)
            paragraphs = list(column.find('p')) if column else []
            count = 2 if target.parent.name == 'arizona-rest-areas' else 1
            summary = ' '.join(p.text() for p in paragraphs[:count])
            if first(card, 'p') and first(card, 'p').text() != summary:
                errors.append(f'{path.relative_to(ROOT)}: stale summary for {target.parent.name}')
            overview = first(intro, 'img')
            candidates = [e for e in card.find('img') if 'study-icon' not in e.attrs.get('class', '').split()]
            if overview and candidates:
                expected = (target.parent / overview.attrs['src']).resolve()
                if (path.parent / candidates[0].attrs['src']).resolve() != expected:
                    errors.append(f'{path.relative_to(ROOT)}: stale artwork for {target.parent.name}')
            appearances += 1
    for image in (ROOT / 'assets/images').rglob('*.svg'):
        try:
            ET.parse(image)
        except ET.ParseError as error:
            errors.append(f'{image.relative_to(ROOT)}: invalid SVG ({error})')
    if not (ROOT / 'Resume.pdf').read_bytes().startswith(b'%PDF-'):
        errors.append('Resume.pdf is not a PDF')
    if errors:
        print('\n'.join(errors), file=sys.stderr)
        return 1
    print(f'OK: {len(pages)} pages, {len(targets)} local targets, and {appearances} shared project appearances.')
    print('Local links, anchors, image references, project content, SVGs, and resume passed.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
