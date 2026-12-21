"""Build Lumiel's RSS from public magazine article pages (standard library only)."""
import argparse
import json
import re
import tempfile
from datetime import datetime
from email.utils import format_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://lumieltech.com/"
ATOM = "http://www.w3.org/2005/Atom"
ET.register_namespace("atom", ATOM)

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.links, self.meta, self.schemas = [], {}, []
        self.canonical = ""
        self.h1 = ""
        self._h1 = False
        self._json = None
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.canonical = a.get("href", "")
        if tag == "meta":
            self.meta[a.get("name") or a.get("property") or ""] = a.get("content", "")
        if tag == "h1":
            self._h1 = True
        if tag == "script" and a.get("type") == "application/ld+json":
            self._json = []

    def handle_data(self, data):
        if self._h1:
            self.h1 += data
        if self._json is not None:
            self._json.append(data)

    def handle_endtag(self, tag):
        if tag == "h1":
            self._h1 = False
        if tag == "script" and self._json is not None:
            obj = json.loads("".join(self._json))
            self.schemas.extend(obj.get("@graph", [obj]) if isinstance(obj, dict) else obj)
            self._json = None

def clean(s):
    return " ".join((s or "").split())

def article_paths(root):
    listing = Page((root / "news.html").read_text(encoding="utf-8"))
    paths = []
    for href in listing.links:
        u = urlsplit(urljoin(BASE, href))
        if u.netloc == "lumieltech.com" and re.fullmatch(r"/magazine-[a-zA-Z0-9_-]+\.html", u.path):
            p = u.path[1:]
            if p not in paths:
                paths.append(p)
    if not paths:
        raise ValueError("No published magazine articles linked from news.html")
    return paths

def build(root):
    rss = ET.Element("rss", version="2.0")
    channel = ET.SubElement(rss, "channel")
    for key, value in [("title", "루미엘 기술 매거진"), ("link", BASE + "news.html"),
                       ("description", "광촉매, 선박 방오, 수처리 및 기능성 표면 연구"), ("language", "ko")]:
        ET.SubElement(channel, key).text = value
    ET.SubElement(channel, "{" + ATOM + "}link", href=BASE + "rss.xml", rel="self", type="application/rss+xml")
    for path in article_paths(root):
        page = Page((root / path).read_text(encoding="utf-8"))
        if "noindex" in page.meta.get("robots", "").lower():
            continue
        expected = BASE + path
        if page.canonical != expected:
            raise ValueError("Unexpected canonical URL: " + path)
        schema = next((x for x in page.schemas if isinstance(x, dict) and
                       x.get("@type") in ("Article", "NewsArticle", "BlogPosting")), {})
        title = clean(page.h1 or schema.get("headline"))
        summary = clean(page.meta.get("description") or schema.get("description"))
        if not title or not summary:
            raise ValueError("Missing article title or description: " + path)
        item = ET.SubElement(channel, "item")
        ET.SubElement(item, "title").text = title
        ET.SubElement(item, "link").text = expected
        ET.SubElement(item, "guid", isPermaLink="true").text = expected
        ET.SubElement(item, "description").text = summary
        date = schema.get("datePublished") or page.meta.get("article:published_time")
        if date:
            dt = datetime.fromisoformat(date.replace("Z", "+00:00"))
            if dt.tzinfo is not None:
                ET.SubElement(item, "pubDate").text = format_datetime(dt)
    if not channel.findall("item"):
        raise ValueError("RSS would have no public items")
    ET.indent(rss, space="  ")
    return ET.tostring(rss, encoding="utf-8", xml_declaration=True) + b"\n"

def self_test():
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        def add(slug, title, summary):
            (root / ("magazine-" + slug + ".html")).write_text(
                '<link rel="canonical" href="' + BASE + 'magazine-' + slug + '.html">'
                '<meta name="description" content="' + summary + '"><h1>' + title + '</h1>', encoding="utf-8")
        listing = root / "news.html"
        listing.write_text('<a href="magazine-one.html">One</a>', encoding="utf-8")
        add("one", "First &amp; test", "Original")
        assert ET.fromstring(build(root)).findtext("channel/item/title") == "First & test"
        add("one", "Updated", "Changed")
        add("two", "New", "New summary")
        listing.write_text('<a href="magazine-two.html">Two</a><a href="magazine-one.html">One</a>', encoding="utf-8")
        items = ET.fromstring(build(root)).findall("channel/item")
        assert [i.findtext("title") for i in items] == ["New", "Updated"]
        assert items[1].findtext("description") == "Changed"
        listing.write_text('<a href="magazine-two.html">Two</a>', encoding="utf-8")
        assert len(ET.fromstring(build(root)).findall("channel/item")) == 1

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--check", action="store_true")
    p.add_argument("--self-test", action="store_true")
    args = p.parse_args()
    if args.self_test:
        self_test()
        print("RSS update/add/remove regression tests passed")
        return
    data = build(ROOT)
    target = ROOT / "rss.xml"
    if args.check:
        if target.read_bytes() != data:
            raise SystemExit("RSS is stale; regenerate first")
    else:
        target.write_bytes(data)
    print(f'{len(ET.fromstring(data).findall("channel/item"))} public RSS items')

if __name__ == "__main__":
    main()
