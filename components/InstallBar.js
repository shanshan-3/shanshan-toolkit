import CopyButton from './CopyButton';

export default function InstallBar({ command }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-elevated py-2.5 pl-4 pr-2.5">
      <code tabIndex={0} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-ink">{command}</code>
      <CopyButton text={command} label="Copy" ariaLabel="Copy install command" variant="primary" />
    </div>
  );
}
