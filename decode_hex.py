from pathlib import Path
path = Path('frontend/client/src/components/ChatInterface.js')
data = path.read_bytes()
start = data.index(b'<h2>') + 4
end = data.index(b'</h2>', start)
print(data[start:end])
print(len(data[start:end]))
