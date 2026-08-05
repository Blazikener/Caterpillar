from pathlib import Path
files = [
  Path('qr_codes/CAT-101.png'),
  Path('qr_codes/CAT-205.png'),
  Path('qr_codes/CAT-303.png')
]
for f in files:
    if not f.exists():
        print(f, 'MISSING')
        continue
    b = f.read_bytes()
    s = ''.join(chr(c) if 32 <= c < 127 else '.' for c in b)
    i = s.find('http')
    print(f.name, '->', 'FOUND' if i!=-1 else 'NO-URL')
    if i!=-1:
        print(s[i:i+240])
        print('---')
