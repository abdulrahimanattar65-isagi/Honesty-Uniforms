import { Eye, Target } from 'lucide-react';
import { content } from '../data/content';
import './mission-vision.css';

export function MissionVisionSection() {
  return <section className="company-purpose section-space" aria-labelledby="company-purpose-heading">
    <div className="page-width">
      <div className="company-purpose-heading" data-reveal>
        <p className="eyebrow">WHAT DRIVES US</p>
        <h2 id="company-purpose-heading">Made with purpose.<br />Built on <em>trust.</em></h2>
        <p>Our commitment today. Our ambition for tomorrow.</p>
      </div>
      <div className="company-purpose-grid">
        {content.missionVision.map((item, index) => {
          const Icon = index === 0 ? Target : Eye;
          return <article className="purpose-card" key={item.title} aria-labelledby={`company-${item.title.toLowerCase()}`} data-reveal>
            <div className="purpose-card-visual"><span className="purpose-card-number">0{index + 1} / OUR PURPOSE</span><img className="purpose-card-art purpose-card-upload" src={index === 0 ? "/assets/images/about-us-mission-team-target.jpg" : "/assets/images/about-us-vision-team-looking-ahead.jpg"} alt={index === 0 ? "A team working together around a target and arrow" : "A team looking ahead with a telescope, binoculars and a magnifying glass"} loading="lazy" /></div>
            <div className="purpose-card-content">
              <div className="purpose-card-title"><span className="purpose-card-icon"><Icon size={25} strokeWidth={1.5} aria-hidden="true" /></span><h3 id={`company-${item.title.toLowerCase()}`}>Our {item.title}</h3></div>
              <p>{item.text}</p>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
