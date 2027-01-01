import { categories } from '../data/content';

// Visible bounds remove each supplied image's transparent canvas padding.
const modelBounds: Record<string, readonly number[]> = {
  'school-uniforms': [1600, 2400, 225, 539, 1392, 2312],
  'college-uniforms': [1600, 2400, 147, 183, 1345, 2265],
  'hospital-uniforms': [1600, 2400, 438, 468, 1397, 2207],
  'corporate-uniforms': [1600, 2400, 226, 209, 1128, 2187],
  'hotel-restaurant-uniforms': [1600, 2400, 377, 269, 1315, 2113],
  'industrial-uniforms': [1600, 2400, 366, 299, 1359, 2186],
  'promotional-tshirts': [1600, 2400, 315, 383, 1460, 2310],
  'security-uniforms': [1024, 1536, 53, 6, 916, 1531],
};

export function CollectionModel({ card }: { card: { slug: string; image: string; title?: string; name?: string } }) {
  const label = card.title ?? card.name;
  const bounds = modelBounds[card.slug];
  if (!bounds || !categories.some(category => category.slug === card.slug && category.image === card.image)) {
    return <img src={card.image} alt={label} width="1024" height="1536" loading="lazy" />;
  }
  const [width, height, left, top, right, bottom] = bounds;
  return <svg className="collection-gallery-model" viewBox={`${left} ${top} ${right - left} ${bottom - top}`} preserveAspectRatio="xMidYMax meet" role="img" aria-label={label}>
    <image href={card.image} width={width} height={height} />
  </svg>;
}
