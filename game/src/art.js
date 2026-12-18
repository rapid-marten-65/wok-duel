// Hand-drawn SVG art: flavour shapes, dish bowls, chef and customer faces.
import { FLAVOURS } from './cards.js';

export function flavourIcon(flavour, colour = '#fff') {
  const shape = FLAVOURS[flavour].shape;
  const paths = {
    flame: '<path d="M12 1c1 5-4 7-4 11a4.5 4.5 0 0 0 9 0c0-2-1-3.4-2-5-.3 1.4-1 2.3-2 3 .6-3.2.2-6.4-1-9z"/>',
    circle: '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="9" r="2.6" fill="rgba(255,255,255,.55)"/>',
    triangle: '<path d="M12 3 22 20H2z"/><path d="M12 9.5 17.5 19h-11z" fill="rgba(255,255,255,.45)"/>',
    diamond: '<path d="M12 2 21 12 12 22 3 12z"/><path d="M12 7l4.5 5L12 17 7.5 12z" fill="rgba(255,255,255,.45)"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="${colour}" aria-hidden="true">${paths[shape]}</svg>`;
}

export const heartIcon = (colour = '#ff5a4e') =>
  `<svg viewBox="0 0 24 24" fill="${colour}" aria-hidden="true"><path d="M12 21C6 16.5 2.5 12.8 2.5 8.9 2.5 5.9 4.8 3.5 7.7 3.5c1.8 0 3.4 1 4.3 2.4.9-1.4 2.5-2.4 4.3-2.4 2.9 0 5.2 2.4 5.2 5.4 0 3.9-3.5 7.6-9.5 12.1z"/></svg>`;

export const flameIcon = (lit) =>
  `<svg viewBox="0 0 24 24" fill="${lit ? '#ff7a2f' : '#8a7a6a'}" aria-hidden="true"><path d="M12 1c1.2 5.4-4.4 7.6-4.4 12a4.9 4.9 0 0 0 9.8 0c0-2.2-1.1-3.8-2.2-5.5-.3 1.5-1.1 2.5-2.2 3.3.7-3.5.2-7-1-9.8z"/></svg>`;

// A steaming bowl tinted by flavour; trick cards get a wok with a star burst.
export function dishArt(card) {
  if (card.kind === 'trick') {
    return `<svg viewBox="0 0 120 92" aria-hidden="true">
      <path d="M14 44h92c-3 22-20 36-46 36S17 66 14 44z" fill="#2e2a33"/>
      <ellipse cx="60" cy="44" rx="46" ry="9" fill="#4a4454"/>
      <path d="M60 8l4.5 12L77 21l-9.5 8 3 12.5L60 34l-10.5 7.5 3-12.5L43 21l12.5-1z" fill="#f2b134"/>
      <path d="M30 34c-3-6 3-8 0-14M90 34c-3-6 3-8 0-14" stroke="#bfe8ef" stroke-width="4" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  const c = FLAVOURS[card.flavour].colour;
  return `<svg viewBox="0 0 120 92" aria-hidden="true">
    <path d="M38 30c-4-8 4-10 0-18M60 28c-4-8 4-10 0-18M82 30c-4-8 4-10 0-18"
      stroke="#cfd8dc" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M12 42h96c-3 26-22 42-48 42S15 68 12 42z" fill="${c}"/>
    <path d="M12 42h96c-.6 6-2 11-4.4 16H16.4C14 53 12.6 48 12 42z" fill="rgba(0,0,0,.16)"/>
    <ellipse cx="60" cy="42" rx="48" ry="10" fill="#fff3d6"/>
    <circle cx="40" cy="41" r="7" fill="${c}"/><circle cx="60" cy="38" r="8" fill="#f2b134"/>
    <circle cx="80" cy="41" r="7" fill="#57b93c"/><circle cx="50" cy="44" r="5" fill="#ef6aa5"/>
    <circle cx="71" cy="44" r="5" fill="${c}"/>
    <path d="M84 14l22-9M90 22l22-6" stroke="#8a5a2b" stroke-width="4.5" stroke-linecap="round"/>
  </svg>`;
}

export function chefFace(hue, angry = false) {
  return `<svg class="face" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="36" r="21" fill="#f2c79b"/>
    <path d="M11 30c-4-13 6-24 21-24s25 11 21 24c-7-5-13-7-21-7s-14 2-21 7z" fill="#fffaf0"/>
    <rect x="12" y="27" width="40" height="8" rx="4" fill="${hue}"/>
    <circle cx="24" cy="40" r="2.6" fill="#2b1608"/><circle cx="40" cy="40" r="2.6" fill="#2b1608"/>
    ${angry
      ? '<path d="M19 34l9 3M45 34l-9 3" stroke="#2b1608" stroke-width="3" stroke-linecap="round"/><path d="M25 52c4-3 10-3 14 0" stroke="#93254c" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : '<path d="M24 49c5 4 11 4 16 0" stroke="#93254c" stroke-width="3" fill="none" stroke-linecap="round"/>'}
    <circle cx="17" cy="47" r="4" fill="#ef6aa5" opacity=".55"/><circle cx="47" cy="47" r="4" fill="#ef6aa5" opacity=".55"/>
  </svg>`;
}

export function customerFace(customer) {
  return `<svg class="customer" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M10 64c2-13 11-19 22-19s20 6 22 19z" fill="${customer.shirt}"/>
    <circle cx="32" cy="30" r="19" fill="${customer.skin}"/>
    <path d="M13 28c0-12 8-19 19-19s19 7 19 19c-6-8-12-11-19-11s-13 3-19 11z" fill="${customer.hair}"/>
    <circle cx="25" cy="32" r="2.5" fill="#2b1608"/><circle cx="39" cy="32" r="2.5" fill="#2b1608"/>
    <ellipse cx="32" cy="42" rx="4.6" ry="3.4" fill="#93254c"/>
    <circle cx="18" cy="39" r="3.8" fill="#ef6aa5" opacity=".5"/><circle cx="46" cy="39" r="3.8" fill="#ef6aa5" opacity=".5"/>
  </svg>`;
}

export function brokenHeart() {
  return `<svg class="broken-heart" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21C6 16.5 2.5 12.8 2.5 8.9 2.5 5.9 4.8 3.5 7.7 3.5c1.8 0 3.4 1 4.3 2.4.9-1.4 2.5-2.4 4.3-2.4 2.9 0 5.2 2.4 5.2 5.4 0 3.9-3.5 7.6-9.5 12.1z" fill="#8a7a8f"/>
    <path d="M12 5l-2.4 4 3.4 2.4L10.6 16l2 3" stroke="#241239" stroke-width="1.7" fill="none" stroke-linejoin="round"/>
  </svg>`;
}
