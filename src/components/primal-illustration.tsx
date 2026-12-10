import { ArrowUpRight, Compass, Leaf, MoveRight } from 'lucide-react';

export function PrimalIllustration(){
  return <div className="hero-art" aria-label="Illustration representing direction and recalibration" role="img">
    <svg className="hero-art-svg" viewBox="0 0 640 500" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="primal-bg" x1="88" y1="30" x2="560" y2="470" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E9F2E6"/><stop offset="1" stopColor="#F6F8F2"/>
        </linearGradient>
        <linearGradient id="primal-disc" x1="210" y1="70" x2="490" y2="390" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D9E9D1"/><stop offset="1" stopColor="#F2F6EC"/>
        </linearGradient>
        <linearGradient id="primal-needle" x1="310" y1="145" x2="360" y2="340" gradientUnits="userSpaceOnUse">
          <stop stopColor="#76A16B"/><stop offset="1" stopColor="#1C4A3B"/>
        </linearGradient>
      </defs>
      <rect x="18" y="18" width="604" height="464" rx="22" fill="url(#primal-bg)"/>
      <circle cx="350" cy="226" r="176" fill="url(#primal-disc)"/>
      <circle cx="350" cy="226" r="145" stroke="#B9D0B2" strokeOpacity=".7"/>
      <circle cx="350" cy="226" r="113" stroke="#B9D0B2" strokeOpacity=".6" strokeDasharray="3 7"/>
      <circle cx="350" cy="226" r="83" stroke="#A8C39F" strokeOpacity=".58"/>
      <path d="M211 253c39-48 91-71 154-68 56 3 92 25 131 70M225 283c47-35 93-47 145-39 44 7 75 26 106 61M245 315c40-20 77-24 119-13 37 10 68 31 91 57" stroke="#A1BE98" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round"/>
      <path d="M170 375c69-51 139-73 218-57 54 11 91 35 130 71M153 405c79-45 157-57 229-35 49 15 80 33 113 62" stroke="#A1BE98" strokeOpacity=".38" strokeWidth="2" strokeLinecap="round"/>
      <path d="m350 94 18 114-18 150-18-150 18-114Z" fill="url(#primal-needle)"/>
      <path d="m350 94 18 114-18-18V94Z" fill="#D9F36A"/>
      <circle cx="350" cy="208" r="13" fill="#1C4A3B" stroke="#D9F36A" strokeWidth="3"/>
      <path d="M350 53v17M350 384v17M177 226h17M506 226h17" stroke="#71966A" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="350" cy="226" r="4" fill="#D9F36A"/>
      <path d="M92 119c28-20 53-23 75-8M471 116c19-12 42-13 67-2M85 357c19 9 35 10 50 4" stroke="#A7C69E" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="121" cy="153" r="5" fill="#A7C69E"/><circle cx="519" cy="333" r="4" fill="#A7C69E"/>
      <path d="M480 383c15-12 29-15 43-9-9 16-23 22-43 9Z" fill="#A9C99D" fillOpacity=".65"/>
      <path d="M480 383c14-3 26-4 40-9" stroke="#7FA277" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
    <div className="art-label art-label-top"><span className="art-label-icon"><Compass size={17}/></span><span><b>Find your bearing</b><small>Start with a moment of clarity</small></span></div>
    <div className="art-label art-label-bottom"><span className="art-label-icon art-label-leaf"><Leaf size={17}/></span><span><b>Move with intention</b><small>One considered step at a time</small></span><ArrowUpRight className="art-label-arrow" size={16}/></div>
    <div className="art-caption">PAUSE <i/> REFLECT <i/> REALIGN</div>
  </div>;
}
