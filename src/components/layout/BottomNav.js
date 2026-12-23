/**
 * PWA Tactile Bottom Navigation Dock (Mobile Adaptive)
 */

export function renderBottomNav(activeRoute = '') {
  const isDashboard = !activeRoute || activeRoute === '' || activeRoute === '#' || activeRoute === '#dashboard';
  const isConverter = activeRoute.startsWith('#tool/universal-converter') || activeRoute.startsWith('#tool/converter') || activeRoute.startsWith('#tool/markdown-docs');
  const isPdf = activeRoute.startsWith('#tool/pdf') || activeRoute.startsWith('#view/pdf') || activeRoute.startsWith('#preview/pdf') || activeRoute.startsWith('#reader/pdf');
  const isArchive = activeRoute === '#archive' || activeRoute.startsWith('#server-archive');
  const isQr = activeRoute.startsWith('#tool/qr');

  const navItem = (href, icon, label, isActive) => `
    <a href="${href}" onclick="if(window.navigator?.vibrate)window.navigator.vibrate(8);try{window.__ds_soundEngine?.playToggle();}catch(_){}" class="relative flex flex-col items-center justify-center py-1.5 px-1 sm:px-1.5 rounded-xl flex-1 min-h-[44px] transition-[transform,color,background-color] duration-150 ease-out active:scale-95 touch-manipulation select-none min-w-0 ${
      isActive 
        ? 'text-[#C43C00] dark:text-[#FF7033] font-bold bg-black/[0.06] dark:bg-white/[0.10]' 
        : 'text-[#5E5D57] hover:text-[#141413] hover:bg-black/[0.03] dark:text-[#8E8C84] dark:hover:text-[#F2F0EA] dark:hover:bg-white/[0.05] font-medium'
    }">
      ${isActive ? '<span class="absolute top-1 w-5 h-[2.5px] rounded-full bg-[#FF4F00]"></span>' : ''}
      <i data-lucide="${icon}" class="w-5 h-5 shrink-0 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}"></i>
      <span class="text-[10.5px] font-mono uppercase tracking-tight mt-0.5 truncate max-w-[68px] leading-tight text-center">${label}</span>
    </a>
  `;

  return `
    <nav class="md:hidden fixed bottom-3 left-3 right-3 z-40 max-w-md mx-auto rounded-2xl p-1.5 flex items-center justify-around gap-0.5 glass-dock safe-bottom">
      ${navItem('#', 'layout-grid', 'Trang chủ', isDashboard)}
      ${navItem('#tool/universal-converter', 'refresh-cw', 'Converter', isConverter)}
      ${navItem('#tool/pdf-studio', 'file-text', 'PDF', isPdf)}
      ${navItem('#archive', 'archive', 'File nén', isArchive)}
      ${navItem('#tool/qr-multi', 'qr-code', 'Mã QR', isQr)}
    </nav>
  `;
}
