from pathlib import Path
p=Path('nowhere.html');s=p.read_text(encoding='utf-8').replace('const top=mobile?72:80,rowH=', 'const top=mobile?128:80,rowH=');p.write_text(s,encoding='utf-8')
