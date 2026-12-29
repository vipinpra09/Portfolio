"""Content contracts for the portfolio page, runnable with python3."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

class PortfolioParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.cards = []; self.in_title = False; self.in_card = False
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'article' and 'proj-card' in attrs.get('class', '').split(): self.cards.append(''); self.in_card = True
        if tag == 'h3' and self.in_card: self.in_title = True
    def handle_endtag(self, tag):
        if tag == 'h3': self.in_title = False
        if tag == 'article': self.in_card = False
    def handle_data(self, data):
        if self.in_title and self.cards: self.cards[-1] += data

class PortfolioContract(unittest.TestCase):
    def test_exact_project_order(self):
        parser = PortfolioParser(); parser.feed(Path('index.html').read_text())
        self.assertEqual([x.strip() for x in parser.cards], ['RoadCode', 'Attendify', 'ProjectSetu', 'BunkMeter'])

if __name__ == '__main__': unittest.main()
