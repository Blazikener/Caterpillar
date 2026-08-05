from pathlib import Path
p = Path(__file__).parent / 'qr_codes'
if not p.exists():
    print('QR folder missing:', p)
else:
    for f in sorted(p.iterdir()):
        if not f.is_file():
            continue
        b = f.read_bytes()
        s = ''.join(chr(c) if 32 <= c < 127 else '.' for c in b)
        i = s.find('http')
        print(f.name, '->', 'FOUND' if i!=-1 else 'NO-URL')
        if i!=-1:
            snippet = s[i:i+300]
            print(snippet)
            print('---')
