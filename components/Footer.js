export default function Footer() {
  return (
    <footer className="mt-20 overflow-hidden rounded-[20px] bg-elevated pt-6 [container-type:inline-size]">
      <div className="flex justify-between gap-4 px-5 text-[14px] text-secondary">
        <span>Agent skills by shanshan</span>
        <a href="#top" className="transition-colors hover:text-ink">Back to top</a>
      </div>
      <div
        aria-hidden="true"
        className="mb-[-0.07em] mt-12 select-none whitespace-nowrap text-center font-pixel text-[20cqi] font-bold leading-[0.72] tracking-[-0.02em] text-ink"
      >
        shanshan
      </div>
    </footer>
  );
}
