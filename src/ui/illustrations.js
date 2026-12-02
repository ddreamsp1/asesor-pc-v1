export function getMinimalIllustration(key, label = "") {
  const safeLabel = String(label).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
  const icons = {
    office: `
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="4" y="6" width="24" height="16" rx="2.5" />
        <path d="M11 26h10M16 22v4" />
        <path d="M9 12h7M9 16h12" />
      </svg>`,
    local_ai: `
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="8" y="8" width="16" height="16" rx="3" />
        <rect x="12" y="12" width="8" height="8" rx="1.5" />
        <path d="M12 4v4M20 4v4M12 24v4M20 24v4M4 12h4M4 20h4M24 12h4M24 20h4" />
      </svg>`,
    gaming: `
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="4" y="10" width="24" height="13" rx="6.5" />
        <path d="M10 14v5M7.5 16.5h5" />
        <circle cx="20.5" cy="15" r="1" fill="currentColor" />
        <circle cx="23.5" cy="18" r="1" fill="currentColor" />
      </svg>`,
    essential: `
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="6" y="7" width="20" height="7" rx="2" />
        <rect x="6" y="18" width="20" height="7" rx="2" stroke-dasharray="3 2.5" />
        <path d="M16 20v3M14.5 21.5h3" />
      </svg>`,
    full_gpu: `
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="4" y="9" width="24" height="14" rx="2.5" />
        <circle cx="12" cy="16" r="3.5" />
        <circle cx="21" cy="16" r="3.5" />
        <path d="M8 23v2.5M14 23v2.5" />
      </svg>`,
    cpu: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="7" y="7" width="14" height="14" rx="2.5" />
        <rect x="10.5" y="10.5" width="7" height="7" rx="1" />
        <path d="M11 4v3M17 4v3M11 21v3M17 21v3M4 11h3M4 17h3M21 11h3M21 17h3" />
      </svg>`,
    motherboard: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="5" y="4" width="18" height="20" rx="2" />
        <rect x="8" y="7" width="6" height="6" rx="1" />
        <path d="M17 7v8M20 7v8M8 17h12M8 20h8" />
      </svg>`,
    ram: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="4" y="9" width="20" height="9" rx="1.5" />
        <path d="M8 12v3M12 12v3M16 12v3M20 12v3M7 18v2M14 18v2M21 18v2" />
      </svg>`,
    storage: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="5" y="7" width="18" height="14" rx="2.5" />
        <path d="M5 16h18" />
        <circle cx="9" cy="18.5" r="0.8" fill="currentColor" />
        <path d="M13 18.5h6" />
      </svg>`,
    cooler: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <circle cx="14" cy="14" r="9" />
        <circle cx="14" cy="14" r="2" />
        <path d="M14 7c2.5 0 4 1.8 3.5 4M21 14c0 2.5-1.8 4-4 3.5M14 21c-2.5 0-4-1.8-3.5-4M7 14c0-2.5 1.8-4 4-3.5" />
      </svg>`,
    psu: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="4" y="7" width="20" height="14" rx="2.5" />
        <path d="M15 10.5l-3 4h4l-2 3.5" />
      </svg>`,
    case: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="7" y="4" width="14" height="20" rx="2.5" />
        <circle cx="14" cy="8" r="1" fill="currentColor" />
        <path d="M10 19h8" />
      </svg>`,
    gpu: `
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${safeLabel}">
        <rect x="4" y="8" width="20" height="11" rx="2" />
        <circle cx="10.5" cy="13.5" r="2.8" />
        <circle cx="18" cy="13.5" r="2.8" />
        <path d="M7 19v2.5M12 19v2.5" />
      </svg>`
  };

  return icons[key] || icons.cpu;
}
