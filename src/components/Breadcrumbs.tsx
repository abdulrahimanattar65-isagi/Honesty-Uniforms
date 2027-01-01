import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './breadcrumbs.css';

type BreadcrumbItem = { label: string; to?: string };

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return <nav className="page-breadcrumbs" aria-label="Breadcrumb"><ol>
    {items.map((item, index) => <li key={item.label}>
      {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
      {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
    </li>)}
  </ol></nav>;
}
