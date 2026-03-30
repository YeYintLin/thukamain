from pathlib import Path\nlines = Path('services/ai_service.js').read_text().splitlines()\nfor i,line in enumerate(lines, start=1):\n    if 140 <= i <= 260:\n        print(f'{i}: {line}')
