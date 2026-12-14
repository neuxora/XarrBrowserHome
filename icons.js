(() => {
  // Curated iOS Home Screen style app icons for popular domains
  // Each returns an SVG string designed for a full-bleed 56x56 iOS squircle
  const BRAND_ICONS = [
    {
      match: /(^|\.)youtube\.com$|youtu\.be$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#FFFFFF"/>
        <rect x="11" y="18" width="42" height="28" rx="8.5" fill="#FF0033"/>
        <polygon points="27.5,25.5 27.5,38.5 39.5,32" fill="#FFFFFF"/>
      </svg>`
    },
    {
      match: /^mail\.google\.com$|gmail\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#FFFFFF"/>
        <path d="M13 44V23.5L22 30.5V44H15.5C14.1 44 13 42.9 13 41.5Z" fill="#4285F4"/>
        <path d="M51 44V23.5L42 30.5V44H48.5C49.9 44 51 42.9 51 41.5Z" fill="#34A853"/>
        <path d="M42 30.5L51 23.5V21C51 18.6 48.3 17.3 46.4 18.7L42 22V30.5Z" fill="#FBBC04"/>
        <path d="M22 30.5V22L32 29.5L42 22V30.5L32 38L22 30.5Z" fill="#EA4335"/>
        <path d="M13 21V23.5L22 30.5V22L17.6 18.7C15.7 17.3 13 18.6 13 21Z" fill="#C5221F"/>
      </svg>`
    },
    {
      match: /(^|\.)github\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="ghbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2B3137"/><stop offset="100%" stop-color="#14171A"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#ghbg)"/>
        <path fill="#FFFFFF" fill-rule="evenodd" clip-rule="evenodd" d="M32 13C21.5 13 13 21.5 13 32c0 8.4 5.4 15.5 13 18 1 .2 1.3-.4 1.3-.9v-3.3c-5.3 1.1-6.4-2.5-6.4-2.5-.9-2.2-2.1-2.8-2.1-2.8-1.7-1.2.1-1.2.1-1.2 1.9.1 2.9 2 2.9 2 1.7 2.9 4.5 2.1 5.6 1.6.2-1.2.7-2.1 1.2-2.6-4.2-.5-8.7-2.1-8.7-9.4 0-2.1.7-3.8 2-5.1-.2-.5-.9-2.4.2-5 0 0 1.6-.5 5.2 2a18 18 0 0 1 9.5 0c3.6-2.5 5.2-2 5.2-2 1.1 2.6.4 4.5.2 5 1.2 1.3 2 3 2 5.1 0 7.3-4.5 8.9-8.7 9.4.7.6 1.3 1.8 1.3 3.5v5.2c0 .5.3 1.1 1.3.9 7.6-2.5 13-9.6 13-18C51 21.5 42.5 13 32 13z"/>
      </svg>`
    },
    {
      match: /(^|\.)chatgpt\.com$|chat\.openai\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="gptbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#19C37D"/><stop offset="100%" stop-color="#0E8A5E"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#gptbg)"/>
        <g fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="32" cy="32" r="7.5"/>
          <path d="M32 15.5c4.8 0 8.5 3.6 8.5 8.2v6.8"/>
          <path d="M46.3 23.8c2.4 4.1 1.1 9.2-2.9 11.5l-5.9 3.4"/>
          <path d="M46.3 40.2c-2.4 4.1-7.4 5.5-11.4 3.2L29 40"/>
          <path d="M32 48.5c-4.8 0-8.5-3.6-8.5-8.2v-6.8"/>
          <path d="M17.7 40.2c-2.4-4.1-1.1-9.2 2.9-11.5l5.9-3.4"/>
          <path d="M17.7 23.8c2.4-4.1 7.4-5.5 11.4-3.2L35 24"/>
        </g>
      </svg>`
    },
    {
      match: /^gemini\.google\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#FFFFFF"/>
        <defs><linearGradient id="gemg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285F4"/><stop offset="55%" stop-color="#9B72CB"/><stop offset="100%" stop-color="#D96570"/></linearGradient></defs>
        <path fill="url(#gemg)" d="M32 11c1.6 11.2 9.8 19.4 21 21-11.2 1.6-19.4 9.8-21 21-1.6-11.2-9.8-19.4-21-21 11.2-1.6 19.4-9.8 21-21z"/>
      </svg>`
    },
    {
      match: /^scholar\.google\./i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#FFFFFF"/>
        <path d="M32 15L12 26.5L32 38L52 26.5L32 15Z" fill="#4285F4"/>
        <path d="M19 31.5V41.5C19 45 24.8 48.5 32 48.5C39.2 48.5 45 45 45 41.5V31.5L32 39L19 31.5Z" fill="#2A56C6"/>
        <circle cx="49" cy="39" r="3.2" fill="#4285F4"/>
        <rect x="47.8" y="27" width="2.4" height="11" fill="#4285F4"/>
      </svg>`
    },
    {
      match: /^drive\.google\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#FFFFFF"/>
        <path d="M25.5 16H38.5L51 38L44.5 48.5H31.5L38 38L25.5 16Z" fill="#FBBC04"/>
        <path d="M19.5 48.5H44.5L51 38H26L19.5 48.5Z" fill="#4285F4"/>
        <path d="M25.5 16L13 38L19.5 48.5L32 27L25.5 16Z" fill="#34A853"/>
      </svg>`
    },
    {
      match: /(^|\.)spotify\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#121212"/>
        <circle cx="32" cy="32" r="20" fill="#1DB954"/>
        <g fill="none" stroke="#121212" stroke-width="3.4" stroke-linecap="round">
          <path d="M21 26.5c6.8-2 15.6-1.6 22 1.6"/>
          <path d="M22.8 33c5.6-1.5 12.6-1.1 17.8 1.5"/>
          <path d="M24.6 39c4.4-1 9.8-.8 13.8 1.1"/>
        </g>
      </svg>`
    },
    {
      match: /(^|\.)discord\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="dcbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6B77FF"/><stop offset="100%" stop-color="#4E5AE0"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#dcbg)"/>
        <path fill="#FFFFFF" d="M44.5 21.3a31.6 31.6 0 0 0-7.8-2.4c-.3.6-.7 1.4-1 2.1a29.3 29.3 0 0 0-7.4 0c-.3-.7-.7-1.5-1-2.1a31.5 31.5 0 0 0-7.8 2.4c-4.9 7.3-6.3 14.5-5.6 21.5a31.8 31.8 0 0 0 9.6 4.8c.8-1.1 1.5-2.2 2.1-3.4a20.6 20.6 0 0 1-3.2-1.6c.3-.2.5-.4.8-.6 6.2 2.9 13 2.9 19.2 0 .3.2.5.4.8.6a20.5 20.5 0 0 1-3.2 1.6c.6 1.2 1.3 2.3 2.1 3.4a31.7 31.7 0 0 0 9.6-4.8c.8-8.1-1.3-15.2-5.6-21.5zM25.8 38.4c-1.9 0-3.4-1.7-3.4-3.8s1.5-3.8 3.4-3.8 3.4 1.7 3.4 3.8-1.5 3.8-3.4 3.8zm12.4 0c-1.9 0-3.4-1.7-3.4-3.8s1.5-3.8 3.4-3.8 3.4 1.7 3.4 3.8-1.5 3.8-3.4 3.8z"/>
      </svg>`
    },
    {
      match: /(^|\.)whatsapp\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="wabg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5DF075"/><stop offset="100%" stop-color="#1EB94A"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#wabg)"/>
        <path fill="#FFFFFF" d="M32 14c-9.9 0-18 7.9-18 17.6 0 3.3.9 6.4 2.6 9.1L14 50l9.6-2.5c2.6 1.4 5.5 2.1 8.4 2.1 9.9 0 18-7.9 18-17.6S41.9 14 32 14zm9.4 24.8c-.4 1.1-2.3 2.1-3.2 2.2-.8.1-1.9.2-3.1-.2-.7-.2-1.6-.5-2.8-1-4.9-2.1-8.1-7-8.3-7.3-.2-.3-2-2.6-2-5s1.3-3.5 1.7-4c.4-.5 1-.6 1.3-.6h1c.3 0 .7-.1 1.1.8.4 1 1.4 3.4 1.5 3.6.1.2.2.5 0 .8-.2.3-.3.5-.5.8-.3.3-.5.6-.7.8-.2.2-.5.5-.2 1 .3.5 1.3 2.1 2.7 3.4 1.9 1.7 3.5 2.2 4 2.4.5.2.8.2 1.1-.1.3-.3 1.2-1.4 1.6-1.9.3-.5.7-.4 1.1-.2.5.2 3 1.4 3.5 1.7.5.2.8.4 1 .6.1.2.1 1.2-.3 2.2z"/>
      </svg>`
    },
    {
      match: /(^|\.)x\.com$|twitter\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#0A0A0C"/>
        <path fill="#FFFFFF" d="M35.9 29.1L48.6 14.5h-3l-11 12.7-8.8-12.7H15.6l13.3 19.2-13.3 15.3h3l11.6-13.4 9.3 13.4h10.2L35.9 29.1zm-4.1 4.8l-1.4-1.9-10.7-15.2h4.6l8.6 12.2 1.4 1.9 11.2 15.9h-4.6l-9.1-12.9z"/>
      </svg>`
    },
    {
      match: /(^|\.)notion\.so$|notion\.site$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#FFFFFF"/>
        <path fill="#191919" d="M18 17.5l22-1.8c1.9-.2 2.4.5 3.7 1.4l5 3.5c.8.6 1.1.8 1.1 1.5v25.6c0 1.4-.5 2.2-2.2 2.3l-24 1.4c-1.3.1-2-.1-2.7-1l-4.9-6.3c-.7-1-1-1.7-1-2.7V19.8c0-1.3.5-2.2 3-2.3zm5.4 7.7v18.4l2.8.2V29.8l9.8 14.4h3.2V24.6l-2.8-.2v13.4l-9.6-13.4-3.4.8z"/>
      </svg>`
    },
    {
      match: /(^|\.)instagram\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="igbg" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#FEDA75"/><stop offset="35%" stop-color="#FA7E1E"/><stop offset="68%" stop-color="#D62976"/><stop offset="100%" stop-color="#4F5BD5"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#igbg)"/>
        <rect x="16" y="16" width="32" height="32" rx="9" fill="none" stroke="#FFFFFF" stroke-width="3.6"/>
        <circle cx="32" cy="32" r="7.5" fill="none" stroke="#FFFFFF" stroke-width="3.6"/>
        <circle cx="41.8" cy="22.2" r="2.2" fill="#FFFFFF"/>
      </svg>`
    },
    {
      match: /(^|\.)claude\.ai$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="clbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E48867"/><stop offset="100%" stop-color="#C96442"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#clbg)"/>
        <g stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round">
          <line x1="32" y1="14" x2="32" y2="50"/>
          <line x1="14" y1="32" x2="50" y2="32"/>
          <line x1="19.3" y1="19.3" x2="44.7" y2="44.7"/>
          <line x1="44.7" y1="19.3" x2="19.3" y2="44.7"/>
        </g>
        <circle cx="32" cy="32" r="5" fill="#FFFFFF"/>
      </svg>`
    },
    {
      match: /(^|\.)netflix\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#141414"/>
        <rect x="20" y="14" width="7.5" height="36" fill="#B1060F"/>
        <rect x="36.5" y="14" width="7.5" height="36" fill="#B1060F"/>
        <polygon points="20,14 27.5,14 44,50 36.5,50" fill="#E50914"/>
      </svg>`
    },
    {
      match: /(^|\.)reddit\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="rdbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF571A"/><stop offset="100%" stop-color="#E63900"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#rdbg)"/>
        <circle cx="32" cy="36" r="13" fill="#FFFFFF"/>
        <circle cx="20" cy="32" r="4" fill="#FFFFFF"/>
        <circle cx="44" cy="32" r="4" fill="#FFFFFF"/>
        <circle cx="27" cy="35" r="2.2" fill="#FF4500"/>
        <circle cx="37" cy="35" r="2.2" fill="#FF4500"/>
        <path d="M27.5 41.5c2.2 1.8 6.8 1.8 9 0" fill="none" stroke="#FF4500" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M32 23l3-7.5 7 1.5" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="43.5" cy="17.5" r="2.8" fill="#FFFFFF"/>
      </svg>`
    },
    {
      match: /(^|\.)figma\.com$/i,
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#1E1E1E"/>
        <path d="M24 14h8v12h-8a6 6 0 0 1 0-12z" fill="#F24E1E"/>
        <path d="M32 14h8a6 6 0 0 1 0 12h-8V14z" fill="#FF7262"/>
        <path d="M24 26h8v12h-8a6 6 0 0 1 0-12z" fill="#A259FF"/>
        <circle cx="38" cy="32" r="6" fill="#1ABCFE"/>
        <path d="M24 38h8v6a6 6 0 1 1-6-6h-2z" fill="#0ACF83"/>
      </svg>`
    }
  ];

  // SF Symbols-inspired weather icons
  const WEATHER_SVGS = {
    clear: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" fill="#FFD60A"/>
      <g stroke="#FFD60A" stroke-width="2" stroke-linecap="round">
        <line x1="12" y1="2.5" x2="12" y2="5"/>
        <line x1="12" y1="19" x2="12" y2="21.5"/>
        <line x1="2.5" y1="12" x2="5" y2="12"/>
        <line x1="19" y1="12" x2="21.5" y2="12"/>
        <line x1="5.3" y1="5.3" x2="7.1" y2="7.1"/>
        <line x1="16.9" y1="16.9" x2="18.7" y2="18.7"/>
        <line x1="18.7" y1="5.3" x2="16.9" y2="7.1"/>
        <line x1="7.1" y1="16.9" x2="5.3" y2="18.7"/>
      </g>
    </svg>`,
    partly: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <circle cx="15.5" cy="8.5" r="3.8" fill="#FFD60A"/>
      <path d="M7.5 19h9.2a3.8 3.8 0 0 0 .4-7.6 5.2 5.2 0 0 0-9.9-1.1A4.4 4.4 0 0 0 7.5 19Z" fill="currentColor" opacity="0.95"/>
    </svg>`,
    cloudy: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <path d="M6.8 18.5h10.5a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.5-1.2A4.6 4.6 0 0 0 6.8 18.5Z" fill="currentColor" opacity="0.92"/>
    </svg>`,
    rain: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <path d="M6.8 15.5h10.5a3.7 3.7 0 0 0 .4-7.4 5.2 5.2 0 0 0-9.9-1.1A4.3 4.3 0 0 0 6.8 15.5Z" fill="currentColor" opacity="0.92"/>
      <g stroke="#64D2FF" stroke-width="2" stroke-linecap="round">
        <line x1="8.5" y1="18.5" x2="7.5" y2="21"/>
        <line x1="12.5" y1="18.5" x2="11.5" y2="21"/>
        <line x1="16.5" y1="18.5" x2="15.5" y2="21"/>
      </g>
    </svg>`,
    storm: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <path d="M6.8 15.2h10.5a3.7 3.7 0 0 0 .4-7.4 5.2 5.2 0 0 0-9.9-1.1A4.3 4.3 0 0 0 6.8 15.2Z" fill="currentColor" opacity="0.92"/>
      <polygon points="12.8,14.8 9.8,19.4 12.1,19.4 11.2,22.8 15.2,17.8 12.8,17.8" fill="#FFD60A"/>
    </svg>`
  };

  // Crisp brand logos for the Search Engine switcher button
  const ENGINE_SVGS = {
    Google: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5a4.7 4.7 0 0 1-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.6z"/>
      <path fill="#34A853" d="M12 22c2.8 0 5.1-.9 6.8-2.5l-3.3-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.8v2.7A10 10 0 0 0 12 22z"/>
      <path fill="#FBBC05" d="M6.2 13.6a6 6 0 0 1 0-3.2V7.7H2.8a10 10 0 0 0 0 8.6l3.4-2.7z"/>
      <path fill="#EA4335" d="M12 6.1c1.5 0 2.9.5 3.9 1.5l2.9-2.9A10 10 0 0 0 2.8 7.7l3.4 2.7C7 7.9 9.3 6.1 12 6.1z"/>
    </svg>`,
    Brave: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="#FB542B" d="M19.6 5.6L18.4 3h-2.5L14 4.2h-4L8.1 3H5.6L4.4 5.6 2.8 7.3l1.6 7.8c.5 2.4 2.1 4.4 4.4 5.4l3.2 1.5 3.2-1.5c2.3-1 3.9-3 4.4-5.4l1.6-7.8-1.6-1.7z"/>
      <path fill="#FFFFFF" d="M16.2 9.4l-2.6 1.5.9 2.3-2.5 1.8-2.5-1.8.9-2.3-2.6-1.5 1.2-2.2 3 1.4 3-1.4 1.2 2.2zm-4.2 6.9l2.4 1.4-2.4 1.3-2.4-1.3 2.4-1.4z"/>
    </svg>`,
    YouTube: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4.5" fill="#FF0033"/>
      <polygon points="10,8.7 10,15.3 15.8,12" fill="#FFFFFF"/>
    </svg>`,
    Scholar: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 4L2.5 9.5L12 15L21.5 9.5L12 4Z" fill="#4285F4"/>
      <path d="M6 12v4.8c0 1.8 2.7 3.2 6 3.2s6-1.4 6-3.2V12l-6 3.5L6 12Z" fill="#2A56C6"/>
    </svg>`,
    GitHub: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.5 2 2 6.5 2 12c0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.8 1a9.5 9.5 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.7c0 .3.2.6.7.5A10 10 0 0 0 22 12c0-5.5-4.5-10-10-10z"/>
    </svg>`
  };

  window.IOSIcons = {
    getBrandSvg(url) {
      try {
        const host = new URL(url).hostname;
        const hit = BRAND_ICONS.find((b) => b.match.test(host));
        return hit ? hit.svg : null;
      } catch {
        return null;
      }
    },
    getEngineSvg(name) {
      return ENGINE_SVGS[name] || ENGINE_SVGS.Google;
    },
    getWeatherSvg(code) {
      if (code === 0) return WEATHER_SVGS.clear;
      if (code <= 2) return WEATHER_SVGS.partly;
      if (code <= 48) return WEATHER_SVGS.cloudy;
      if (code >= 95) return WEATHER_SVGS.storm;
      return WEATHER_SVGS.rain;
    }
  };
})();
