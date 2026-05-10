import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET

try:
    req = urllib.request.Request(f'http://localhost:8001/proxy?url={urllib.parse.quote("https://odyoloji.org.tr/feed/")}')
    with urllib.request.urlopen(req) as response:
        body = response.read().decode('utf-8')
        root = ET.fromstring(body)
        items = root.findall('.//item')
        print(f"odyoloji.org.tr items: {len(items)}")

    req2 = urllib.request.Request(f'http://localhost:8001/proxy?url={urllib.parse.quote("https://odyomed.com/feed/")}')
    with urllib.request.urlopen(req2) as response2:
        body2 = response2.read().decode('utf-8')
        root2 = ET.fromstring(body2)
        items2 = root2.findall('.//item')
        print(f"odyomed.com items: {len(items2)}")
except Exception as e:
    print(e)
