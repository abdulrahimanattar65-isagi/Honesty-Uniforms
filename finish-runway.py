from pathlib import Path
p=Path('runway.html');s=p.read_text(encoding='utf-8').replace('const changed=i!==this.index;if(changed&&!silent)', 'const changed=i!==this.index;if(!changed){this.schedule();return}if(changed&&!silent)');p.write_text(s,encoding='utf-8')
