from pathlib import Path
p=Path('src/components/ContactEnquiry.tsx');s=p.read_text(encoding='utf-8').replace("'\\\\+?[0-9][0-9 ()-]{6,18}[0-9]'", "'\\\\+?[0-9][0-9\\\\s\\\\(\\\\)\\\\-]{6,18}[0-9]'");p.write_text(s,encoding='utf-8')
p=Path('src/components/HeroShowcase.tsx');s=p.read_text(encoding='utf-8').replace("transition={{ type: 'spring', stiffness: 115, damping: 23, mass: .8 }}", "transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 115, damping: 23, mass: .8 }}");p.write_text(s,encoding='utf-8')
p=Path('src/components/Sections.tsx');s=p.read_text(encoding='utf-8').replace("transition={{ duration: .3 }}", "transition={{ duration: reduced ? 0 : .3 }}");p.write_text(s,encoding='utf-8')
p=Path('src/components/Header.tsx');s=p.read_text(encoding='utf-8').replace("transition={{ duration: .2 }}", "transition={{ duration: reduced ? 0 : .2 }}").replace("transition={{ duration: .4, ease:", "transition={{ duration: reduced ? 0 : .4, ease:");p.write_text(s,encoding='utf-8')
