import Link from 'next/link';

export default function LandingHero() {
  return (
    <section className="landing-hero">
      <svg
        className="hero-rings"
        viewBox="0 0 1600 550"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ring-color" x1="0" x2="1">
            <stop stopColor="#3e68eb" />
            <stop offset=".55" stopColor="#8e42ed" />
            <stop offset="1" stopColor="#346dcc" />
          </linearGradient>
          <linearGradient id="ring-fade" x1="0" x2="0" y1="0" y2="1">
            <stop offset=".15" stopColor="white" />
            <stop offset=".85" stopColor="black" />
          </linearGradient>
          <mask id="ring-mask">
            <rect width="1600" height="550" fill="url(#ring-fade)" />
          </mask>
        </defs>
        <g fill="none" stroke="url(#ring-color)" mask="url(#ring-mask)">
          {Array.from({ length: 12 }, (_, index) => (
            <ellipse
              key={index}
              cx="520"
              cy="185"
              rx={405 + index * 20}
              ry={450 + index * 20}
              strokeWidth={index < 4 ? 7 : 3}
              opacity={0.65 - index * 0.04}
            />
          ))}
        </g>
      </svg>
      <div className="landing-hero-copy">
        <p className="landing-kicker">CYBERLAB · HANDS-ON SECURITY LEARNING</p>
        <h1>
          Keamanan siber.
          <br />
          Pelajari. Uji. Pahami.
        </h1>
        <p className="landing-intro">
          Belajar lewat lab nyata. Uji aplikasi yang dirancang untuk latihan, temukan
          celahnya, dan pahami cara memperbaikinya. Bangun kemampuanmu, mulai dari dasar.
        </p>
        <div className="landing-actions">
          <Link className="landing-button" href="/dashboard">
            Mulai belajar
          </Link>
          <a className="landing-button-outline" href="#kurikulum">
            Jelajahi lab
          </a>
        </div>
      </div>
    </section>
  );
}
