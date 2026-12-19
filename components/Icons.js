const S = ({ children, size = 20, fill = 'none', ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{children}</svg>
);
export const IFeed = (p) => <S {...p}><path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 10v4" /></S>;
export const IPlaylist = (p) => <S {...p}><rect x="3" y="3" width="13" height="13" rx="2" /><path d="M7 20h12a2 2 0 0 0 2-2V7" /><path d="M8 13V8l4 1" /><circle cx="7" cy="13" r="1" /></S>;
export const IStats = (p) => <S {...p}><path d="M3 21h18M6 17V10M11 17V5M16 17v-4M20 17V8" /></S>;
export const IHeart = ({ filled, ...p }) => <S fill={filled ? 'currentColor' : 'none'} {...p}><path d="M12 20s-7-4.4-9.3-8.6C1.2 8.6 2.8 5 6.3 5c2 0 3.2 1 3.9 2.2h3.6C14.5 6 15.7 5 17.7 5c3.5 0 5.1 3.6 3.6 6.4C19 15.6 12 20 12 20z" /></S>;
export const IClock = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></S>;
export const IHistory = (p) => <S {...p}><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4M8 13h3M8 17h6" /></S>;
export const ISearch = (p) => <S {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></S>;
export const IPlay = (p) => <S fill="currentColor" stroke="none" {...p}><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" /></S>;
export const IPause = (p) => <S fill="currentColor" stroke="none" {...p}><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></S>;
export const IPrev = (p) => <S fill="currentColor" stroke="none" {...p}><path d="M6 5h2v14H6zM20 5.5v13a.8.8 0 0 1-1.2.7L9.5 12.7a.8.8 0 0 1 0-1.4l9.3-6.5a.8.8 0 0 1 1.2.7z" /></S>;
export const INext = (p) => <S fill="currentColor" stroke="none" {...p}><path d="M16 5h2v14h-2zM4 5.5v13a.8.8 0 0 0 1.2.7l9.3-6.5a.8.8 0 0 0 0-1.4L5.2 4.8A.8.8 0 0 0 4 5.5z" /></S>;
export const IShuffle = (p) => <S {...p}><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></S>;
export const IRepeat = ({ one, ...p }) => <S {...p}><path d="m17 2 4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" />{one && <text x="12" y="14.5" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">1</text>}</S>;
export const IVolume = ({ level = 1, ...p }) => <S {...p}><path d="M11 5 6 9H3v6h3l5 4z" />{level > 0 && <path d="M15.5 8.5a5 5 0 0 1 0 7" />}{level > 0.5 && <path d="M18.5 5.5a9 9 0 0 1 0 13" />}{level === 0 && <path d="m16 9 5 6M21 9l-5 6" />}</S>;
export const IQueue = (p) => <S {...p}><path d="M3 6h13M3 12h9M3 18h7" /><path d="M17 18V9l4-1" /><circle cx="15" cy="18" r="2" /></S>;
export const IMore = (p) => <S fill="currentColor" stroke="none" {...p}><circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" /></S>;
export const IClose = (p) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>;
export const IMenu = (p) => <S {...p}><path d="M4 7h16M4 12h16M4 17h16" /></S>;
export const IPlus = (p) => <S {...p}><path d="M12 5v14M5 12h14" /></S>;
export const IFolder = (p) => <S {...p}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></S>;
export const IRefresh = (p) => <S {...p}><path d="M20 11a8 8 0 0 0-14.7-4.3L3 9M3 4v5h5M4 13a8 8 0 0 0 14.7 4.3L21 15M21 20v-5h-5" /></S>;
export const IInfo = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></S>;
export const IGift = (p) => <S {...p}><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3 8 4s0 4 4 4zM12 8s1.5-5 4-4 0 4-4 4z" /></S>;
export const IChevron = (p) => <S {...p}><path d="m9 6 6 6-6 6" /></S>;
export const IBack = (p) => <S {...p}><path d="m15 6-6 6 6 6" /></S>;
export const IDown = (p) => <S {...p}><path d="m6 9 6 6 6-6" /></S>;
export const INote = (p) => <S {...p}><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></S>;
export const IDisc = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /></S>;
export const IUser = (p) => <S {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></S>;
export const ITrash = (p) => <S {...p}><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" /></S>;
export const IDownload = (p) => <S {...p}><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></S>;
export const ICopy = (p) => <S {...p}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></S>;
export const ICompass = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></S>;
export const ISun = (p) => <S {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></S>;
export const IMoon = (p) => <S {...p}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></S>;
