'use client';

import { useEffect, useState } from 'react';
import MarkdownText from './MarkdownText';
import { skillFilePath } from '../lib/skill-file-path';

function fileUrl(slug, file) {
  return `/skills/skills/${skillFilePath(slug, file).split('/').map(encodeURIComponent).join('/')}`;
}

// Only SKILL.md ships with the page; other files load when opened.
export default function FileExplorer({ slug, files, binaries, skillMd }) {
  const defaultFile = files.find((f) => f === 'SKILL.md' || f.endsWith('/SKILL.md')) || files[0] || null;
  const [selected, setSelected] = useState(defaultFile);
  const [expanded, setExpanded] = useState(false);
  const [contents, setContents] = useState({ 'SKILL.md': skillMd }); // file -> text, or null if loading failed

  const isBinary = binaries.includes(selected);

  function load(file) {
    const store = (text) => setContents((prev) => ({ ...prev, [file]: text }));
    store(undefined);
    fetch(fileUrl(slug, file))
      .then((res) => (res.ok ? res.text() : null))
      .then(store, () => store(null));
  }

  useEffect(() => {
    if (selected && !isBinary && contents[selected] == null) load(selected);
  }, [selected]);

  const isSkillMd = Boolean(selected && (selected === 'SKILL.md' || selected.endsWith('/SKILL.md')));
  const rawContent = selected ? contents[selected] : undefined;
  const isMd = Boolean(selected && /\.md$/i.test(selected));
  const content = isSkillMd && rawContent
    ? rawContent.replace(/^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/, '')
    : rawContent;

  const isLong = Boolean(content && (content.split(/\r?\n/).length > 16 || content.length > 900));

  function handleSelect(file) {
    setSelected(file);
    setExpanded(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr] lg:items-start">
      <div
        className="animate-enter overflow-hidden rounded-[14px] border border-hairline bg-surface lg:sticky lg:top-5"
        style={{ '--enter-delay': '60ms' }}
      >
        <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
          <p className="micro-label">Files ({files.length})</p>
        </div>
        <ul data-lenis-prevent className="max-h-[420px] divide-y divide-hairline/60 overflow-y-auto">
          {files.map((file) => {
            const active = selected === file;
            return (
              <li key={file}>
                <button
                  type="button"
                  onClick={() => handleSelect(file)}
                  aria-pressed={active}
                  className={`block w-full truncate px-4 py-2.5 text-left text-[13px] transition-colors ${
                    active
                      ? 'bg-elevated font-medium text-ink'
                      : 'text-secondary hover:bg-canvas hover:text-ink'
                  }`}
                  title={file}
                >
                  {file}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <section
        aria-label="File preview"
        className="animate-enter min-w-0 overflow-hidden rounded-[14px] border border-hairline bg-surface"
        style={{ '--enter-delay': '80ms' }}
      >
        <div className="relative">
          <div
            data-lenis-prevent={expanded || undefined}
            tabIndex={isLong && expanded ? 0 : undefined}
            className={`px-6 py-6 transition-[max-height] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none sm:px-7 ${
              !isLong
                ? ''
                : expanded
                  ? 'max-h-[72vh] overflow-y-auto'
                  : 'max-h-[420px] overflow-hidden'
            }`}
          >
            {!selected && <p className="text-[13px] text-muted">Select a file to preview it.</p>}
            {isBinary && <p className="text-[13px] text-muted">Preview unavailable — binary file.</p>}
            {selected && !isBinary && content === undefined && (
              <p role="status" className="text-[13px] text-muted">Loading {selected}…</p>
            )}
            {selected && !isBinary && content === null && (
              <p role="alert" className="text-[13px] text-secondary">
                Couldn&apos;t load this file.{' '}
                <button
                  type="button"
                  onClick={() => load(selected)}
                  className="font-medium text-ink underline decoration-strong underline-offset-4"
                >
                  Try again
                </button>
              </p>
            )}
            {content != null && isMd && <MarkdownText>{content}</MarkdownText>}
            {content != null && !isMd && (
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-hairline bg-elevated p-4 font-mono text-[12px] leading-relaxed text-secondary">
                {content}
              </pre>
            )}
          </div>

          {isLong && !expanded && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-surface via-surface/90 to-transparent pb-5 pt-20">
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="pressable pointer-events-auto rounded-full border border-strong bg-surface px-4 py-1.5 text-[12px] font-medium text-ink shadow-sm hover:bg-elevated"
              >
                Show more
              </button>
            </div>
          )}
        </div>

        {isLong && expanded && (
          <div className="flex items-center justify-center border-t border-hairline bg-canvas/50 px-6 py-3">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="pressable rounded-full border border-hairline bg-surface px-4 py-1.5 text-[12px] font-medium text-secondary hover:border-strong hover:text-ink"
            >
              Show less
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
