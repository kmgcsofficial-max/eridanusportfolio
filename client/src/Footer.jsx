import { Link } from './router.jsx';
import { Todo, Social, SceneVisual, useContent } from './ui.jsx';
const col = (title, items) => <div><h2>{title}</h2><ul>{items.map(([t, to]) => <li key={to}><Link to={to}>{t}</Link></li>)}</ul></div>;
export default function Footer() {
  const { company } = useContent();
  return (
    <footer className="footer"><SceneVisual kind="horizon" /><div className="wrap">
      <div className="cols">
        <div><Link to="/" className="brand" aria-label="Eridanus Technology, home"><img className="brand-logo footer-logo" src="/eridanus-logo.png" alt="Eridanus Technologies" /></Link><p>A freelancing and digital services agency creating digital experiences and technology solutions.</p></div>
        {col('Company', [['About Us','/about'],['Our Team','/team'],['Credits','/credits'],['Portfolio','/portfolio'],['FAQs','/faqs']])}
        {col('Services', [['Web Development','/services/web-development'],['Mobile App Development','/services/mobile-app-development'],['SEO','/services/seo'],['3D Modeling','/services/3d-modelling'],['College Projects','/services/academic-project-development'],['Game Development','/services/game-development']])}
        <div><h2>Connect</h2><ul><li><Link to="/contact">Contact Us</Link></li>
          <li>{company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : <Todo>business email</Todo>}</li>
          {company.phone && <li><a href={`tel:${company.phone.replace(/[^\d+]/g, '')}`}>{company.phone}</a></li>}
          <li>{company.social?.length ? <Social list={company.social} /> : <Todo>social links</Todo>}</li></ul></div>
      </div>
      <p className="giant" aria-hidden="true">Eridanus</p>
      <div className="bottom"><span>© {new Date().getFullYear()} Eridanus Technology. All rights reserved.</span>
        <span><Link to="/privacy-policy">Privacy Policy</Link><Link to="/terms-and-conditions">Terms &amp; Conditions</Link><Link to="/refund-policy">Refund Policy</Link></span></div>
    </div></footer>
  );
}
