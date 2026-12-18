import React from 'react';
import type { SkillCode } from '../types';

/** Minh hoạ SVG tĩnh cho lưới kỹ năng (theo "layout mới" chủ dự án gửi, 2026-12-18).
 * Markup lấy nguyên từ bản mockup, không chỉnh sửa nội dung — chỉ dùng để trang trí
 * (aria-hidden), không mang thông tin cần đọc bằng trình đọc màn hình. */
const ART: Partial<Record<SkillCode, string>> = {
  r: `<svg aria-hidden="true" class="art" viewBox="0 0 160 135" fill="none"><defs><linearGradient id="ill-r" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#65b5ff"></stop><stop offset="1" stop-color="#3061de"></stop></linearGradient></defs>
 <ellipse cx="81" cy="119" rx="53" ry="7" fill="#3061de" opacity=".12"></ellipse>
 <circle cx="82" cy="68" r="56" fill="#65b5ff" opacity=".13"></circle>
 <g fill="#65b5ff"><path d="M24 16q1 9 10 10-9 1-10 10-2-9-10-10 8-1 10-10m115 73q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9"></path><circle cx="146" cy="45" r="2.7"></circle><circle cx="17" cy="97" r="3.5"></circle></g>
 <g><g transform="rotate(-10 80 70)">
<path d="M20 40Q51 31 80 49 111 29 140 39l-5 71q-25-5-49 5-6 6-13 0-26-11-49-5Z" fill="#2656af"></path>
<path d="M15 33Q40 24 80 43q36-20 65-11l-6 72q-25-5-53 6-7 7-13 0-25-11-52-5Z" fill="url(#ill-r)"></path>
<path d="M24 33q26-9 56 12 25-18 56-13l-4 67q-31-2-52 11-26-13-50-10Z" fill="#a4c7f3"></path>
<path d="M27 30q26-8 53 12l-1 64q-22-15-47-11Z" fill="#e5f3ff"></path>
<path d="M80 42q23-20 53-15l-4 67q-28-1-50 12Z" fill="#fff"></path>
<path d="M26 25q31-3 54 17l-1 64Q54 87 31 91Z" fill="#fff"></path>
<path d="m79 105 1-63q6-5 12-8l-3 65Z" fill="#d1e3fc"></path>
<path d="M39 41q15 0 29 10M40 52q15 0 28 10M41 63q16 1 27 10M42 74q8 0 19 6M99 60q9-6 22-7M98 71q9-6 22-7M98 82q8-6 17-6" fill="none" stroke="#a0bdee" stroke-width="3.4" stroke-linecap="round"></path>
<path d="M101 30q7-3 15-3l-1 30-7-5-8 8Z" fill="#fd6c53"></path>
</g></g></svg>`,
  l: `<svg aria-hidden="true" class="art" viewBox="0 0 160 135" fill="none"><defs><linearGradient id="ill-l" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#ff9ebe"></stop><stop offset="1" stop-color="#df3786"></stop></linearGradient></defs>
 <ellipse cx="81" cy="119" rx="53" ry="7" fill="#df3786" opacity=".12"></ellipse>
 <circle cx="82" cy="68" r="56" fill="#ff9ebe" opacity=".13"></circle>
 <g fill="#ff9ebe"><path d="M24 16q1 9 10 10-9 1-10 10-2-9-10-10 8-1 10-10m115 73q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9"></path><circle cx="146" cy="45" r="2.7"></circle><circle cx="17" cy="97" r="3.5"></circle></g>
 <g><g transform="rotate(13 82 66)">
<path d="M32 84V64a49 49 0 0 1 98 0v22" fill="none" stroke="#9f2e71" stroke-width="13"></path>
<path d="M30 72V61a50 49 0 0 1 100 0v11" fill="none" stroke="url(#ill-l)" stroke-width="13"></path>
<path d="M31 53a50 49 0 0 1 86-25" fill="none" stroke="#ffbfd6" stroke-width="3.6" stroke-linecap="round"></path>
<path d="M27 55h11v24H27zm95 0h11v24h-11z" fill="#97295d"></path>
<g transform="rotate(-9 43 88)"><rect x="20" y="67" width="33" height="42" rx="16" fill="url(#ill-l)"></rect><rect x="36" y="61" width="26" height="55" rx="12" fill="#a52162"></rect><rect x="35" y="59" width="21" height="54" rx="10" fill="url(#ill-l)"></rect><path d="M42 68v19" stroke="#ffb3d3" stroke-width="4" stroke-linecap="round"></path></g>
<g transform="rotate(9 117 87)"><rect x="107" y="67" width="33" height="42" rx="16" fill="url(#ill-l)"></rect><rect x="98" y="61" width="24" height="55" rx="12" fill="#a52162"></rect><rect x="104" y="59" width="22" height="54" rx="10" fill="url(#ill-l)"></rect><path d="M112 68v19" stroke="#ffb3d3" stroke-width="4" stroke-linecap="round"></path></g></g>
<path d="M15 36v-20l15-3v5l-11 2v14a6 5 0 1 1-4-4Z" fill="#ec5897"></path>
<path d="M140 26V8l11 4v5l-7-3v11a5 4 0 1 1-4-4Z" fill="#ee77a3"></path></g></svg>`,
  w: `<svg aria-hidden="true" class="art" viewBox="0 0 160 135" fill="none"><defs><linearGradient id="ill-w" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#76e3b5"></stop><stop offset="1" stop-color="#0e9875"></stop></linearGradient></defs>
 <ellipse cx="81" cy="119" rx="53" ry="7" fill="#0e9875" opacity=".12"></ellipse>
 <circle cx="82" cy="68" r="56" fill="#76e3b5" opacity=".13"></circle>
 <g fill="#76e3b5"><path d="M24 16q1 9 10 10-9 1-10 10-2-9-10-10 8-1 10-10m115 73q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9"></path><circle cx="146" cy="45" r="2.7"></circle><circle cx="17" cy="97" r="3.5"></circle></g>
 <g><g transform="rotate(-12 80 65)">
<rect x="36" y="17" width="84" height="105" rx="10" fill="#187958"></rect>
<rect x="35" y="12" width="84" height="105" rx="10" fill="url(#ill-w)"></rect>
<rect x="43" y="18" width="68" height="92" rx="6" fill="#bcf2df"></rect>
<rect x="44" y="17" width="66" height="88" rx="5" fill="#fff"></rect>
<path d="M61 38h32M61 50h32M61 62h32M61 74h19" stroke="#83cdb8" stroke-width="4" stroke-linecap="round"></path>
<path d="M29 30h17M29 46h17M29 62h17M29 78h17M29 94h17" stroke="#15635d" stroke-width="5.5" stroke-linecap="round"></path>
<path d="M29 28h13M29 44h13M29 60h13M29 76h13M29 92h13" stroke="#92e6d0" stroke-width="2.4" stroke-linecap="round"></path></g>
<g transform="rotate(35 115 62)">
<rect x="105" y="16" width="20" height="76" rx="3" fill="#f79132"></rect><rect x="105" y="16" width="12" height="76" fill="#ffcd4e"></rect>
<path d="M105 92h20l-10 19Z" fill="#ffdba9"></path><path d="m111 103 4 8 4-8Z" fill="#2d455f"></path>
<path d="M105 23V14q0-5 5-5h10q5 0 5 5v9Z" fill="#fc7468"></path><path d="M105 21h20v7h-20z" fill="#2f6781"></path><path d="M110 34v50" stroke="#ffec92" stroke-width="3" stroke-linecap="round"></path></g></g></svg>`,
  s: `<svg aria-hidden="true" class="art" viewBox="0 0 160 135" fill="none"><defs><linearGradient id="ill-s" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#ffa37c"></stop><stop offset="1" stop-color="#ed4b53"></stop></linearGradient></defs>
 <ellipse cx="81" cy="119" rx="53" ry="7" fill="#ed4b53" opacity=".12"></ellipse>
 <circle cx="82" cy="68" r="56" fill="#ffa37c" opacity=".13"></circle>
 <g fill="#ffa37c"><path d="M24 16q1 9 10 10-9 1-10 10-2-9-10-10 8-1 10-10m115 73q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9"></path><circle cx="146" cy="45" r="2.7"></circle><circle cx="17" cy="97" r="3.5"></circle></g>
 <g><g transform="rotate(12 80 66)">
<path d="M80 88v26m-17 1h34" stroke="#972f40" stroke-width="8" fill="none" stroke-linecap="round"></path>
<path d="M79 89v24m-16 0h33" stroke="#fc7461" stroke-width="6" fill="none" stroke-linecap="round"></path>
<path d="M45 54v7a35 35 0 0 0 70 0v-7" fill="none" stroke="#ac3640" stroke-width="8" stroke-linecap="round"></path>
<path d="M44 51v7a35 35 0 0 0 70 0v-7" fill="none" stroke="#ff7961" stroke-width="7" stroke-linecap="round"></path>
<rect x="55" y="9" width="50" height="75" rx="25" fill="#a52b49"></rect><rect x="54" y="6" width="50" height="74" rx="25" fill="url(#ill-s)"></rect>
<path d="M64 21q5-9 15-9" fill="none" stroke="#ffdbbc" stroke-width="4" stroke-linecap="round"></path>
<path d="M55 33h13m-13 10h13M55 53h13m23-20h12M91 43h12M91 53h12" stroke="#ba3543" stroke-width="4" stroke-linecap="round"></path>
<rect x="75" y="57" width="8" height="14" rx="4" fill="#ffcf9c"></rect></g>
<path d="M20 53v10m8-17v23m-16-12v3m118 2v14m8-22v25m8-16v9" stroke="#fe876f" stroke-width="4.4" stroke-linecap="round"></path></g></svg>`,
  g: `<svg aria-hidden="true" class="art" viewBox="0 0 160 135" fill="none"><defs><linearGradient id="ill-g" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#a493ff"></stop><stop offset="1" stop-color="#5b48cb"></stop></linearGradient></defs>
 <ellipse cx="81" cy="119" rx="53" ry="7" fill="#5b48cb" opacity=".12"></ellipse>
 <circle cx="82" cy="68" r="56" fill="#a493ff" opacity=".13"></circle>
 <g fill="#a493ff"><path d="M24 16q1 9 10 10-9 1-10 10-2-9-10-10 8-1 10-10m115 73q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9"></path><circle cx="146" cy="45" r="2.7"></circle><circle cx="17" cy="97" r="3.5"></circle></g>
 <g><g transform="rotate(-11 80 62)">
<path d="m40 51 79 1v36q-39 23-79-1Z" fill="#403193"></path>
<path d="M40 47h78v35q-45 13-78-2Z" fill="url(#ill-g)"></path>
<path d="M12 45 80 19l69 29v6L81 84 12 52Z" fill="#413894"></path>
<path d="M10 44 79 13l70 33-68 30Z" fill="url(#ill-g)"></path>
<path d="m17 43 61-27 60 27" stroke="#b4a0ff" stroke-width="3" fill="none"></path>
<path d="m80 44 49 9v36" fill="none" stroke="#ffbc32" stroke-width="4" stroke-linecap="round"></path>
<ellipse cx="80" cy="42" rx="8.5" ry="5" fill="#5344b1"></ellipse><ellipse cx="80" cy="40" rx="7" ry="4" fill="#bdabff"></ellipse>
<path d="M120 105q3-19 9-22 7 3 9 22-8 6-18 0Z" fill="#fca32f"></path><circle cx="129" cy="83" r="5.5" fill="#ffd358"></circle>
</g>
<g transform="rotate(14 64 105)"><rect x="26" y="91" width="77" height="23" rx="9" fill="#c7bbff"></rect><rect x="26" y="89" width="75" height="20" rx="9" fill="white"></rect><ellipse cx="96" cy="100" rx="7" ry="9" fill="#aca2ff"></ellipse><path d="M55 89h13v23H55Z" fill="#ff616d"></path><path d="m56 107-4 15 8-4 6 5 2-14" fill="#dc4564"></path></g></g></svg>`,
  v: `<svg aria-hidden="true" class="art" viewBox="0 0 160 135" fill="none"><defs><linearGradient id="ill-v" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#ffe683"></stop><stop offset="1" stop-color="#ffa52a"></stop></linearGradient></defs>
 <ellipse cx="81" cy="119" rx="53" ry="7" fill="#ffa52a" opacity=".12"></ellipse>
 <circle cx="82" cy="68" r="56" fill="#ffe683" opacity=".13"></circle>
 <g fill="#ffe683"><path d="M24 16q1 9 10 10-9 1-10 10-2-9-10-10 8-1 10-10m115 73q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9"></path><circle cx="146" cy="45" r="2.7"></circle><circle cx="17" cy="97" r="3.5"></circle></g>
 <g><g transform="rotate(13 85 62)"><rect x="49" y="15" width="80" height="94" rx="12" fill="#c97321"></rect><rect x="49" y="11" width="80" height="93" rx="12" fill="#ffae3d"></rect><path d="M113 27v32" stroke="#ffdf75" stroke-width="4" stroke-linecap="round"></path></g>
<g transform="rotate(-12 65 67)"><rect x="23" y="25" width="88" height="91" rx="12" fill="#e39126"></rect><rect x="23" y="20" width="88" height="91" rx="12" fill="url(#ill-v)"></rect><rect x="29" y="25" width="76" height="78" rx="8" fill="#fffdf2"></rect>
<path d="M43 75 56 40l13 35M48 63h16" stroke="#e17624" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="none"></path><path d="M92 56v19m0-8a9 10 0 1 1-18 0 9 10 0 1 1 18 0Z" stroke="#f5962f" stroke-width="5.5" stroke-linecap="round" fill="none"></path>
<path d="M43 89h47" stroke="#ffd898" stroke-width="5" stroke-linecap="round"></path></g></g></svg>`,
};

export const SkillArt: React.FC<{ k: SkillCode }> = ({ k }) => {
  const svg = ART[k];
  if (!svg) return null;
  // eslint-disable-next-line react/no-danger
  return <span dangerouslySetInnerHTML={{ __html: svg }} />;
};
