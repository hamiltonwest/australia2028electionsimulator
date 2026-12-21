"""Index the M/l/z paths emitted by local.py so a close zoom skips distant features.
Run after --regional. Whole rings stay intact, including holes and long roads.
"""
from pathlib import Path
import json, re
from collections import defaultdict

def index_paths(data):
    chunks = {}
    for key, path in data['paths'].items():
        if len(path) < 10000:
            continue
        groups = defaultdict(list)
        for part in path.split('M')[1:]:
            coords = [int(n) for n in re.findall(r'-?\d+', part)]
            x, y = coords[:2]
            west = east = x
            north = south = y
            for dx, dy in zip(coords[2::2], coords[3::2], strict=True):
                x += dx
                y += dy
                west, east = min(west, x), max(east, x)
                north, south = min(north, y), max(south, y)
            size = 512
            while size < max(east-west, south-north):
                size *= 2
            groups[(west//size, north//size, size)].append(('M'+part, west, north, east, south))
        pieces, spans = [], []
        end = 0
        for items in groups.values():
            paths, west, north, east, south = zip(*items)
            pieces.extend(paths)
            end += sum(map(len, paths))
            spans.append([min(west), min(north), max(east), max(south), end])
        assert end == len(path)
        data['paths'][key] = ''.join(pieces)
        chunks[key] = spans
    data['chunks'] = chunks

if __name__ == '__main__':
    for file in (Path(__file__).resolve().parents[2]/'campaign-geography/local').glob('*.json'):
        data = json.loads(file.read_text())
        index_paths(data)
        file.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
        print(file.stem, sum(map(len, data['chunks'].values())))
