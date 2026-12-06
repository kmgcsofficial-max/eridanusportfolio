export default function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <svg className="hero-art" viewBox="0 0 640 560" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="hero-halo" cx="0" cy="0" r="1" gradientTransform="matrix(0 240 -245 0 336 270)" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E7DDFE" />
            <stop offset="1" stopColor="#F8F5FF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-orb" x1="227" y1="53" x2="387" y2="255" gradientUnits="userSpaceOnUse">
            <stop stopColor="#C4A7FF" />
            <stop offset=".52" stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id="hero-screen" x1="181" y1="153" x2="483" y2="370" gradientUnits="userSpaceOnUse">
            <stop stopColor="#20202A" />
            <stop offset="1" stopColor="#08080D" />
          </linearGradient>
          <linearGradient id="hero-base" x1="136" y1="373" x2="511" y2="458" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F4F1FA" />
            <stop offset=".55" stopColor="#D8D2E4" />
            <stop offset="1" stopColor="#B8B1C7" />
          </linearGradient>
          <linearGradient id="hero-window" x1="223" y1="184" x2="416" y2="335" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBFAFF" />
            <stop offset="1" stopColor="#EDE9FE" />
          </linearGradient>
          <filter id="hero-shadow" x="30" y="52" width="590" height="490" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="17" />
          </filter>
        </defs>
        <circle cx="322" cy="278" r="238" fill="url(#hero-halo)" />
        <ellipse cx="339" cy="445" rx="217" ry="27" fill="#241640" fillOpacity=".13" filter="url(#hero-shadow)" />
        <ellipse cx="323" cy="276" rx="228" ry="86" transform="rotate(-27 323 276)" stroke="#BCA3F5" strokeOpacity=".52" strokeWidth="1.5" />
        <ellipse cx="323" cy="276" rx="196" ry="73" transform="rotate(32 323 276)" stroke="#D7C8F6" strokeWidth="1.5" strokeDasharray="3 9" />
        <circle cx="314" cy="158" r="88" fill="url(#hero-orb)" />
        <path d="M253 139c17-40 68-61 108-39-15-8-43-3-63 13-21 17-34 46-30 70-18-8-25-24-15-44Z" fill="#fff" fillOpacity=".24" />
        <path d="m478 98 32 18v37l-32 19-32-19v-37l32-18Z" fill="#fff" fillOpacity=".8" stroke="#C9B6F1" strokeWidth="1.5" />
        <path d="m478 98 32 18-32 19-32-19 32-18Z" fill="#BFA6F4" />
        <path d="M446 116v37l32 19v-37l-32-19Z" fill="#9470DE" />
        <path d="m478 135 32-19v37l-32 19v-37Z" fill="#7651C2" />
        <circle cx="153" cy="181" r="5" fill="#8B5CF6" />
        <circle cx="493" cy="254" r="4" fill="#8B5CF6" />
        <circle cx="207" cy="109" r="3" fill="#C4A7FF" />
        <path d="M194 131h31M178 151h17" stroke="#C4A7FF" strokeLinecap="round" strokeWidth="2" />
        <rect x="166" y="159" width="316" height="226" rx="13" transform="rotate(3 166 159)" fill="#fff" />
        <path d="m180 168 313 16-11 207-313-17 11-206Z" fill="url(#hero-screen)" />
        <path d="m191 182 291 15-9 174-291-15 9-174Z" fill="url(#hero-window)" />
        <path d="m191 182 291 15-1 18-291-15 1-18Z" fill="#fff" />
        <circle cx="201" cy="192" r="2.5" fill="#F28B82" />
        <circle cx="210" cy="193" r="2.5" fill="#FDD663" />
        <circle cx="219" cy="193" r="2.5" fill="#81C995" />
        <path d="m241 197 29 1.5" stroke="#D9D3E5" strokeLinecap="round" strokeWidth="3" />
        <path d="m218 230 86 5M218 244l64 4" stroke="#B9B0C9" strokeLinecap="round" strokeWidth="4" />
        <path d="m218 268 88 5-2 45-88-5 2-45Z" fill="#E4D9FB" />
        <path d="m229 298 17-18 15 11 18-20 16 31-66-4Z" fill="#A987EE" />
        <circle cx="282" cy="282" r="5" fill="#8B5CF6" />
        <path d="m323 232 105 6M323 247l91 5M323 262l100 5M323 277l74 4" stroke="#C9C2D4" strokeLinecap="round" strokeWidth="4" />
        <path d="m323 301 50 3" stroke="#8B5CF6" strokeLinecap="round" strokeWidth="5" />
        <path d="m151 379 341 18 57 43c4 3 2 9-4 9l-390-20-62-40c-5-3-2-10 4-10l54 3Z" fill="url(#hero-base)" stroke="#B7AFC5" strokeWidth="1.5" />
        <path d="m151 379 341 18 25 19-388-21-26-16 48 2Z" fill="#fff" fillOpacity=".7" />
        <path d="m282 408 91 5-13 9-91-5 13-9Z" fill="#A9A1B8" fillOpacity=".65" />
        <path d="m171 397 89 5M178 404l69 4M403 409l73 4M415 416l47 3" stroke="#A8A0B7" strokeOpacity=".6" strokeLinecap="round" strokeWidth="2" />
        <path d="m502 397 16 12" stroke="#A8A0B7" strokeLinecap="round" strokeWidth="2" />
        <rect x="78" y="453" width="128" height="38" rx="19" fill="#fff" stroke="#E8E2F2" />
        <circle cx="98" cy="472" r="4" fill="#8B5CF6" />
        <path d="M110 472h72" stroke="#777183" strokeLinecap="round" strokeWidth="3" />
      </svg>
      <div className="hero-art-caption"><span>Design</span><i /><span>Build</span><i /><span>Launch</span></div>
    </div>
  );
}
