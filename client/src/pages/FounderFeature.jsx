import { Arrow, Avatar, Icon, SceneVisual, Todo } from '../ui.jsx';

export default function FounderFeature({ founder }) {
  return <section className="section founder-section" aria-labelledby="founder-heading">
    <SceneVisual kind="horizon" />
    <div className="wrap">
      {founder
        ? <div className="founder-layout">
          <div className="founder-content">
            <p className="label">Founder &amp; leadership</p>
            <h2 id="founder-heading">About our founder</h2>
            <h3 className="founder-name">{founder.name}</h3>
            <p className="role">{founder.designation}</p>
            <p className="founder-bio">{founder.bio}</p>
            <div className="founder-highlights">
              <div className="founder-highlight">
                <span className="founder-icon"><Icon name="window" size={23} /></span>
                <h3>Founder and CEO</h3>
                <p>F• As the Founder of Eridanus Technologies, I focus on building innovative solutions and driving company growth.</p>
              </div>
              <div className="founder-highlight">
                <span className="founder-icon"><Icon name="link" size={23} /></span>
                <h3>Managing Director (MD) </h3>
                <p>Senior executive who leads a company's day-to-day operations.</p>
              </div>
            </div>
            <Arrow to={`/team/${founder.slug}`}>Full founder profile</Arrow>
          </div>
          <figure className="founder-photo">
            <Avatar m={founder} large />
            <figcaption>{founder.designation}</figcaption>
          </figure>
        </div>
        : <><p className="label">Founder &amp; leadership</p><h2 id="founder-heading">Meet our founder</h2><p><Todo>founder profile</Todo></p></>}
    </div>
  </section>;
}
