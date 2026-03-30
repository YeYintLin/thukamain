from pathlib import Path
import re
import sys
sys.stdout.reconfigure(encoding='utf-8')
path = Path('backend/server/services/ai_service.js')
data = path.read_text(encoding='utf-8')
match = re.search(r'const myanmarDigits = "([^"]+)";', data)
if match:
    text = match.group(1)
    print('repr:', repr(text))
    print('chars:', list(text))
    print('hex:', [hex(ord(ch)) for ch in text])
else:
    print('no match')
