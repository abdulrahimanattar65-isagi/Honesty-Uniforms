from pathlib import Path
p=Path('showcase.html');s=p.read_text(encoding='utf-8').replace('position:relative;isolation:isolate;width:min','position:relative;isolation:isolate;container-type:inline-size;width:min').replace('clamp(26px,3.05vw,48px)','clamp(26px,3.1cqw,46px)').replace('font-size:clamp(24px,3.5vw,38px)','font-size:clamp(24px,3.1cqw,38px)')
s=s.replace('function openDetail(){clearTimeout(timer);','function openDetail(){clearTimeout(timer);token++;requested=current;')
s=s.replace("event.preventDefault();clearTimeout(timer);const key=link.dataset.content;","event.preventDefault();clearTimeout(timer);token++;requested=current;const key=link.dataset.content;")
p.write_text(s,encoding='utf-8')
