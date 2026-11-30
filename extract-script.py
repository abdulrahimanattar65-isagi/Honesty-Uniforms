from pathlib import Path
import re
h=Path('nowhere.html').read_text(encoding='utf-8')
Path('nowhere-script.js').write_text(re.search(r'<script>([\s\S]*?)</script>',h).group(1),encoding='utf-8')
