import { content } from '../data/content';

const emphasized = [
  'Honesty Uniforms Pvt. Ltd.',
  'uniform manufacturer in Hubballi (Hubli), Karnataka',
  'Mahaveer S. Gugaliya and Dipali Mahaveer Gugaliya',
  'uniform manufacturers in North Karnataka',
  'North Karnataka, Goa, Maharashtra, Andhra Pradesh, and Tamil Nadu',
  'across Pan India and to international markets',
  'customized uniforms',
  'School & College Uniforms, Hospital Uniforms, Corporate Uniforms, Hotel & Restaurant Uniforms, Industrial Uniforms, and Promotional T-Shirts',
  'school uniform manufacturers and corporate uniform suppliers',
  'bulk uniform manufacturing and customized uniform production',
  'IEC (Import Export Code), Startup India (DPIIT), AEPC Membership, ISO 9001, ISO 14001, ISO 45001, ISO 50001, Trademark Registration, Copyright Registration, and Government e-Marketplace (GeM)',
];
const emphasisPattern = new RegExp(`(${emphasized.map(text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');

export function AboutCopy({ className = 'body-copy' }: { className?: string }) {
  return <>{content.introduction.paragraphs.map((paragraph, index) =>
    <p key={index} className={className} data-reveal={className === 'purpose-support' ? undefined : ''}><em>{paragraph.split(emphasisPattern).map((part, i) =>
      emphasized.includes(part) ? <strong key={i}>{part}</strong> : part,
    )}</em></p>,
  )}</>;
}
