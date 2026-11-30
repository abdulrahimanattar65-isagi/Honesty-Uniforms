from pathlib import Path
p=Path('nowhere.html');s=p.read_text(encoding='utf-8')
s='\n'.join(line for line in s.split('\n') if not line.lstrip().startswith('<a class="deck__qr"') and not line.startswith('function drawQR(){'))
s=s.replace('build();drawQR();new ResizeObserver','build();new ResizeObserver')
p.write_text(s,encoding='utf-8')
