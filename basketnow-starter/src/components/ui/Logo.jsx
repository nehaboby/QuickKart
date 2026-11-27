/** QuickKart logo: a rounded app icon (cart + lightning bolt) and the wordmark. Used inside a <Link className="logo">. */
function Logo() {
  return (
    <>
      <svg className="logo-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="qk-logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8B6CFF" />
            <stop offset="1" stopColor="#5933E8" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#qk-logo-grad)" />
        <path d="M14 20h6l5 20h20l5-14H24" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="29" cy="48" r="3.5" fill="#fff" />
        <circle cx="43" cy="48" r="3.5" fill="#fff" />
        <path d="M36 27l-5 8h6l-3 8 9-11h-6l3-5z" fill="#FF6B4A" />
      </svg>
      <span className="logo-word">quick<span>kart</span></span>
    </>
  );
}

export default Logo;