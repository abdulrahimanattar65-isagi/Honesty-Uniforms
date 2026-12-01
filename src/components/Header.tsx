import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { categories, logo, navLinks, content } from '../data/content';

export function Header({ editorial = false }: { editorial?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [previewCategory, setPreviewCategory] = useState<(typeof categories)[number]>(categories[0]);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const reduced = useReducedMotion();
  const links = navLinks.filter(link => link.to !== '/contact');
  const menuButton = useRef<HTMLButtonElement>(null);
  const productButton = useRef<HTMLAnchorElement>(null);
  const mobilePanel = useRef<HTMLDivElement>(null);
  useEffect(() => { setMobileOpen(false); setProductsOpen(false); }, [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobilePanel.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    return () => { document.body.style.overflow = previous; };
  }, [mobileOpen]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (mobileOpen) { setMobileOpen(false); menuButton.current?.focus(); }
        else if (productsOpen) { setProductsOpen(false); productButton.current?.focus(); }
      }
      if (event.key === 'Tab' && mobileOpen && mobilePanel.current) {
        const nodes = Array.from(mobilePanel.current.querySelectorAll<HTMLElement>('a,button')).filter(el => !el.hasAttribute('hidden'));
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, productsOpen]);
  function handleHomeClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMobileOpen(false);
    setProductsOpen(false);
    if (location.pathname === '/') window.scrollTo({ top: 0, behavior: 'instant' });
  }
  return <motion.header initial={editorial || reduced ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }} className={`header ${editorial ? 'header-editorial glass-light' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
    <div className="header-inner">
      <Link to="/" onClick={handleHomeClick} className="brand" aria-label="Honesty Uniforms Home"><img src={logo} width="2045" height="769" alt="Honesty Uniforms" /></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(link => link.label === 'Products' ? <div key={link.to} className="product-nav" onMouseEnter={() => setProductsOpen(true)} onMouseLeave={() => setProductsOpen(false)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setProductsOpen(false); }}>
          <Link ref={productButton} to="/products" className={`nav-link ${location.pathname.startsWith('/products') ? 'active' : ''}`} aria-expanded={productsOpen} aria-controls="products-menu" onFocus={() => setProductsOpen(true)} onClick={() => setProductsOpen(false)}>Products <ChevronDown size={13} aria-hidden="true" /></Link>
          <AnimatePresence>{productsOpen && <motion.div id="products-menu" className="mega-menu" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }} transition={{ duration: reduced ? 0 : .2 }}>
            <div className="mega-inner"><div className="mega-feature"><Link className="mega-title" to="/products">Products <ArrowUpRight size={20} /></Link><div className="mega-preview"><motion.img key={previewCategory.slug} src={previewCategory.image} alt={previewCategory.name} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .18 }} /></div></div><div className="mega-links">{categories.map(cat => <Link key={cat.slug} to={`/products/${cat.slug}`} onMouseEnter={() => setPreviewCategory(cat)} onFocus={() => setPreviewCategory(cat)}><span>{cat.name}</span><ArrowUpRight size={15} aria-hidden="true" /></Link>)}</div></div>
          </motion.div>}</AnimatePresence>
        </div> : <NavLink end={link.to === '/'} key={link.to} to={link.to} onClick={link.to === '/' ? handleHomeClick : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{link.label}</NavLink>)}
      </nav>
      {editorial && <Link to="/contact" className="editorial-quote">Get a Quote<ArrowUpRight size={18} aria-hidden="true" /></Link>}
      <button ref={menuButton} className="mobile-menu-button" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => { setMobileOpen(v => !v); setProductsOpen(false); }}>{mobileOpen ? <X size={25} /> : <Menu size={25} />}</button>
    </div>
    {createPortal(<AnimatePresence>{mobileOpen && <>
      <motion.div className="mobile-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setMobileOpen(false); menuButton.current?.focus(); }} />
      <motion.div ref={mobilePanel} id="mobile-navigation" className="mobile-navigation" role="dialog" aria-modal="true" aria-label="Main navigation" initial={reduced ? false : { x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: reduced ? 0 : .4, ease: [.16, 1, .3, 1] }}>
        <div className="mobile-navigation-top"><Link to="/" onClick={handleHomeClick} aria-label="Honesty Uniforms Home"><img src={logo} width="150" height="57" alt="Honesty Uniforms" /></Link><button className="icon-button" aria-label="Close menu" onClick={() => { setMobileOpen(false); menuButton.current?.focus(); }}><X /></button></div>
        <nav aria-label="Mobile navigation">{links.map(link => link.label === 'Products' ? <div key={link.to}><div className="mobile-products-row"><Link className="mobile-nav-link" to="/products" onClick={() => setMobileOpen(false)}>Products</Link><button className="mobile-products-toggle" aria-label="Toggle product categories" aria-expanded={productsOpen} aria-controls="mobile-product-links" onClick={() => setProductsOpen(v => !v)}><ChevronDown size={20} aria-hidden="true" /></button></div>{productsOpen && <div className="mobile-product-links" id="mobile-product-links"><Link to="/products">Products</Link>{categories.map(cat => <Link key={cat.slug} to={`/products/${cat.slug}`}>{cat.name}</Link>)}</div>}</div> : <NavLink end={link.to === '/'} key={link.to} to={link.to} onClick={link.to === '/' ? handleHomeClick : undefined} className="mobile-nav-link">{link.label}</NavLink>)}</nav>
        <a href={content.contact.phoneHref} className="mobile-contact">{content.contact.phone}<ArrowUpRight size={18} /></a>
      </motion.div>
    </>}</AnimatePresence>, document.body)}
  </motion.header>;
}
