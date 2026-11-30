from pathlib import Path
p=Path('check-nowhere.mjs');s=p.read_text(encoding='utf-8');prefix=s[:s.index('const page = createPage()')]
prefix=prefix.replace("window.HTMLElement.prototype.scrollIntoView = function() {};", "window.HTMLElement.prototype.scrollIntoView = function() {};\n      window.HTMLDialogElement.prototype.showModal = function(){this.open=true};\n      window.HTMLDialogElement.prototype.close = function(){this.open=false};")
Path('check-local-images.mjs').write_text(prefix,encoding='utf-8')
