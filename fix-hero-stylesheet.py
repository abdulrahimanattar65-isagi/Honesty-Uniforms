from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8');s=s.replace('</head>','<link rel="stylesheet" href="/src/components/video-hero.css?direct"></head>');p.write_text(s,encoding='utf-8')
