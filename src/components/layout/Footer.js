/**
 * Footer Component (Dark Professional Minimalism)
 */
export function renderFooter() {
  return `
    <footer class="w-full border-t border-black/[0.06] dark:border-white/[0.07] px-4 sm:px-6 lg:px-8 xl:px-10 py-6 mt-auto text-xs font-mono text-[#63625C] dark:text-[#8E8C84] mb-20 md:mb-0">
      <div class="max-w-[1680px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div class="flex items-center gap-2">
          <span class="font-bold text-[#141413] dark:text-[#F2F0EA]">DuyD3vStudio</span>
          <span class="opacity-40">•</span>
          <span>Studio của Duy cho mọi người dùng</span>
        </div>

        <div class="flex items-center gap-2 text-[#474642] dark:text-[#B8B5AC] font-medium">
          <a href="#terms" class="px-2.5 py-1.5 rounded-xl hover:text-[#C43C00] dark:hover:text-[#FF7033] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-95 transition-[transform,color,background-color] duration-150 ease-out">Điều khoản</a>
          <span class="opacity-40">•</span>
          <a href="#settings" class="px-2.5 py-1.5 rounded-xl hover:text-[#C43C00] dark:hover:text-[#FF7033] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-95 transition-[transform,color,background-color] duration-150 ease-out">Cài đặt</a>
        </div>
      </div>
    </footer>
  `;
}
