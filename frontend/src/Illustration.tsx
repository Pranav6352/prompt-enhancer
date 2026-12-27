// The flight path and folded paper share the editor's accent colors.
export function PaperPlane() {
  return <svg className="plane" viewBox="0 0 320 190" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="wing" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e2fca4"/><stop offset="1" stopColor="#8fdbad"/></linearGradient>
      <linearGradient id="fold" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#74c79e"/><stop offset="1" stopColor="#198675"/></linearGradient>
      <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r=".9" fill="currentColor" opacity=".25"/></pattern>
      <radialGradient id="fade"><stop stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id="dotMask"><ellipse cx="164" cy="95" rx="154" ry="92" fill="url(#fade)"/></mask>
    </defs>
    <rect width="320" height="190" fill="url(#dots)" mask="url(#dotMask)"/>
    <path d="M29 126c21 26 69 23 78 3 6-15-14-21-20-5-10 27 32 43 63-1" stroke="currentColor" strokeWidth="1.9" strokeDasharray="4 6" strokeLinecap="round"/>
    <g stroke="#195948" strokeWidth="1.7" strokeLinejoin="round">
      <path d="m105 83 120-42-50 102-15-37Z" fill="url(#wing)"/>
      <path d="m146 97 79-56-50 102-15-37Z" fill="#e1ffc4"/>
      <path d="m146 97 79-56-65 65-9 20Z" fill="#1d7562"/>
      <path d="m151 126 18-11-9-9Z" fill="#104b42"/>
      <path d="m160 106 65-65-25 93Z" fill="url(#fold)"/>
    </g>
    <path d="m88 68 2 9 9 2-9 2-2 9-2-9-9-2 9-2Zm150 34 3 12 12 3-12 3-3 12-3-12-12-3 12-3Z" fill="#84c997" stroke="#327d61" strokeLinejoin="round"/>
    <path d="m145 29 1.5 6 6 1.5-6 1.5-1.5 6-1.5-6-6-1.5 6-1.5Z" fill="#87b755"/>
    <circle cx="244" cy="68" r="3" fill="#68b59c"/><circle cx="115" cy="52" r="2.7" fill="#97c068"/>
  </svg>;
}
