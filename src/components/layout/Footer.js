/**
 * Footer Component (Dark Professional Minimalism)
 */
export function renderFooter() {
  return `
    <footer class="w-full border-t border-[#D0CEC4] dark:border-[#2B2B2B] px-4 lg:px-8 py-6 mt-auto mt-12 md:mt-16 text-xs font-mono text-[#63625C] dark:text-[#8E8C84] mb-16 md:mb-0">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div class="flex items-center gap-2">
          <span class="font-bold text-[#141413] dark:text-[#F2F0EA]">DuyD3vStudio</span>
          <span>•</span>
          <span>Studio của Duy cho mọi người dùng</span>
        </div>

        <div class="flex items-center gap-4 text-[#474642] dark:text-[#B8B5AC] font-medium">
          <a href="#terms" class="hover:text-[#FF4F00] transition">Điều khoản</a>
          <span>•</span>
          <a href="#settings" class="hover:text-[#FF4F00] transition">Cài đặt</a>
        </div>
      </div>
    </footer>
  `;
}
