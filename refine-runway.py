from pathlib import Path
p=Path('runway.html');s=p.read_text(encoding='utf-8')
s=s.replace("function save(){", "for(const b of bag){const [i,k]=b.id.split('-').map(Number);if(state[i]?.[k]){state[i][k].size=b.size;state[i][k].touched=true;state[i][k].added=true}}\nfunction save(){")
s=s.replace("${j===0?' checked':''}","${state[i][k].size===s?' checked':''}")
s=s.replace('document.body.append(this.host)}',"document.body.append(this.host);const computed=getComputedStyle(this);for(const token of ['--rw-c-panel','--rw-c-text','--rw-c-muted','--rw-c-line','--rw-c-accent','--rw-c-on-accent','--rw-btn-radius','--rw-pill-radius','--rw-bar-r','--rw-thumb-radius','--rw-ease','--rw-ease-sheet','--rw-ease-spring'])this.host.style.setProperty(token,computed.getPropertyValue(token));this.host.style.fontFamily=computed.fontFamily}")
s=s.replace('.rw__media{position:relative;display:block;', '.rw__media{border:0;padding:0;position:relative;display:block;')
p.write_text(s,encoding='utf-8')
