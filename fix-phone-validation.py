from pathlib import Path
import re
p=Path('src/components/ContactEnquiry.tsx');s=p.read_text(encoding='utf-8');s=re.sub(r"pattern=\{field.name === 'phone' \? '[^']+' : undefined\}","pattern={field.name === 'phone' ? PHONE_PATTERN : undefined}",s);p.write_text(s,encoding='utf-8')
