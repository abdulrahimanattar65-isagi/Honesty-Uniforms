from pathlib import Path
p=Path('nowhere.html');h=p.read_text(encoding='utf-8').replace('w=modelH*4/7','w=modelH').replace('colW*7/4*.92','colW*.92').replace('rect.width/(4/7)','rect.width')
h=h.replace('<p class="slip__msg" id="msg"','<a class="slip__enquire pill" href="https://www.honestyuniforms.com/contact">Contact Us for a quote ↗</a><p class="slip__msg" id="msg"')
p.write_text(h,encoding='utf-8')
