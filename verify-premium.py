from pathlib import Path
import hashlib,urllib.request
routes=['/','/about','/products','/products/school-uniforms','/products/college-uniforms','/products/hospital-uniforms','/products/corporate-uniforms','/products/hotel-restaurant-uniforms','/products/industrial-uniforms','/products/promotional-tshirts','/products/security-uniforms','/manufacturing','/gallery','/blogs','/contact']
for route in routes:
 with urllib.request.urlopen('http://127.0.0.1:5173'+route,timeout=10) as r: assert r.status==200,(route,r.status)
files=[p for p in Path('assets/images').rglob('*') if p.is_file() and 'optimized' not in p.parts]
for source in files:
 target=Path('dist')/source
 assert target.exists(),str(target)
 assert hashlib.sha256(source.read_bytes()).digest()==hashlib.sha256(target.read_bytes()).digest(),str(source)
print('Verified:',len(routes),'HTTP routes and',len(files),'unchanged production images.')
