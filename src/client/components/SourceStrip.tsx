import { useStatus } from './Shell';

/** Every live source in a ruled strip along the bottom of the homepage picture, each with its current state. */
export function SourceStrip() {
  const status = useStatus();
  const sources = (status.data?.sources ?? []).filter((s) => s.id !== 'curated');
  return (
    <div className="relative border-t border-line bg-bg/60 backdrop-blur-sm">
      <ul aria-label="Sources and their status" className="no-scrollbar mx-auto flex max-w-[1280px] overflow-x-auto md:px-5">
        <li className="label flex h-16 shrink-0 items-center border-r border-line px-5 text-faint">
          Sources{status.data ? ` ${status.data.ok}/${status.data.total}` : ''}
        </li>
        {sources.length === 0 && <li className="label flex h-16 items-center px-5 text-faint">{status.error ? 'Status unavailable' : 'Checking…'}</li>}
        {sources.map((s) => (
          <li key={`${s.area}-${s.id}`} className="label flex h-16 shrink-0 items-center gap-2 border-r border-line px-5 text-muted" title={s.ok ? `${s.count} items` : `Not responding: ${s.error ?? 'unknown error'}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${s.ok ? 'bg-ok' : 'bg-bad'}`} />
            {s.name}
            <span className="sr-only">{s.ok ? ': responding' : ': not responding'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
