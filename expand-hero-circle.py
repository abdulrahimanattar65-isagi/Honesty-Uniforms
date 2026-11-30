from pathlib import Path
p=Path('nowhere.html');s=p.read_text(encoding='utf-8')
a=s.index('function layoutRing(){');b=s.index('function layoutGrid(){',a)
s=s[:a]+'''function layoutRing(){
 if(grid)return;
 const cx=W*.5,cy=topPad+(H-topPad-bottomPad)*.5+6;
 const frontH=H*(mobile?.19:.255),front=frontH/modelH;
 // Open the centre of the ellipse so the entire headline block stays visible.
 const ry=(H-topPad-bottomPad)*(mobile?.45:.47);
 const rx=Math.min(W*(mobile?.42:.37),W*.5-frontH*(mobile?.27:.34)-(mobile?12:32),ry*(mobile?1.35:1.85));
 stage.style.setProperty('--loop-y',(cy-frontH*.5-6)+'px');
 stage.style.setProperty('--ring-y',cy+'px');ring.style.width=rx*2+'px';ring.style.height=ry*2+'px';
 bodies.forEach((b,i)=>{const a=wrapAngle((i-pos)*STEP),depth=(1+Math.cos(a))/2,near=clamp(1-Math.abs(a)/STEP,0,1),s=front*(.5+.5*depth)*(1+.14*near);place(b,cx+rx*Math.sin(a),cy+ry*Math.cos(a)+modelH*s*.08,s,1,Math.max(0,(1-depth)*2.2-.3),Math.round(depth*1000)+10)})
}
'''+s[b:]
s=s.replace('width:min(65vw,260px);font-size:clamp(22px,5.5vw,30px)','width:min(54vw,230px);font-size:clamp(22px,5.5vw,30px)')
p.write_text(s,encoding='utf-8')
