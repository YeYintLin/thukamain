import re
from pathlib import Path
path = Path('frontend/client/src/components/ChatInterface.js')
data = path.read_text(encoding='utf-8')
match = re.search(r'<h2>(.*?)</h2>', data)
if match:
    title = match.group(1)
    print(title.encode('windows-1252').decode('utf-8'))
else:
    print('no match')
