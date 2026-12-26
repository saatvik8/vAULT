'use client';

// "What do you want to do?": type a job in your own words and pick a task or a tool.

import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { findTasks, queryTools } from '../../lib/query';
import { isTask, POPULAR_TASKS, TASK_GROUPS, TASK_IDS, TASKS, type TaskId } from '../../lib/tool-tasks';
import type { Tool } from '../../lib/types';
import { setQuery, useNavigate } from '../router';
import { ToolMark } from './tools';
import { Chip } from './ui';

interface Option {
  id: string;
  kind: 'task' | 'tool' | 'words';
  title: string;
  hint: string;
  tool?: Tool;
  go: () => void;
}

export function TaskSearch({ tools, task, q }: { tools: Tool[]; task: TaskId | null; q: string }) {
  const listId = useId();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const count = (id: TaskId) => tools.filter((t) => t.tasks?.includes(id)).length;

  const pick = (id: TaskId) => {
    setQuery({ task: id, q: null, category: null, view: null });
    setText('');
    setOpen(false);
  };

  const options = useMemo<Option[]>(() => {
    const typed = text.trim();
    if (!typed) return [];
    const named = queryTools(tools, {}).filter((t) => `${t.name} ${t.was ?? ''}`.toLowerCase().includes(typed.toLowerCase())).slice(0, 4);
    return [
      ...findTasks(typed, 5).map((id): Option => ({ id: `task-${id}`, kind: 'task', title: TASKS[id].label, hint: `${count(id)} tools`, go: () => pick(id) })),
      ...named.map((t): Option => ({ id: `tool-${t.slug}`, kind: 'tool', tool: t, title: t.name, hint: t.was && !t.name.toLowerCase().includes(typed.toLowerCase()) ? `was ${t.was}` : t.category, go: () => navigate(`/tools/${t.slug}`) })),
      {
        id: 'words',
        kind: 'words',
        title: `Search every tool for “${typed}”`,
        hint: '',
        go: () => {
          setQuery({ q: typed, task: null, category: null, view: null });
          setText('');
          setOpen(false);
        },
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, tools]);

  const show = open && options.length > 0;
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!options.length) return;
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if (e.key === 'Enter' && options[active]) {
      e.preventDefault();
      options[active].go();
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <section aria-label="Find a tool by what you want to do" className="border-b border-line py-8 md:py-10">
      <label htmlFor="task-search" className="display block text-2xl md:text-3xl">
        What do you want to do?
      </label>
      <div className="relative mt-4 max-w-3xl">
        <input
          id="task-search"
          type="text"
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={text}
          maxLength={100}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          placeholder="Remove a background, summarise a PDF, make a song…"
          className="h-14 w-full rounded-none border-2 border-ink bg-bg px-4 text-base text-ink placeholder:text-faint md:h-16 md:px-5 md:text-lg"
        />
        <ul id={listId} role="listbox" aria-label="Suggestions" hidden={!show} className="absolute inset-x-0 top-full z-40 mt-1 border border-line bg-bg py-1.5 shadow-2xl shadow-black/40">
          {options.map((o, i) => (
            <li
              key={o.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => i !== active && setActive(i)}
              onClick={o.go}
              className={`flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2 ${i === active ? 'bg-surface text-accent' : 'text-ink'}`}
            >
              {o.tool && <ToolMark tool={o.tool} size="xs" />}
              <span className="min-w-0 flex-1 truncate">{o.title}</span>
              <span className="label shrink-0 text-faint">
                {o.kind === 'tool' ? 'Tool · ' : ''}
                {o.hint}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div role="group" aria-label="Popular tasks" className="mt-4 flex flex-wrap gap-2">
        {POPULAR_TASKS.map((id) => (
          <Chip key={id} active={task === id} onClick={() => (task === id ? setQuery({ task: null }) : pick(id))}>
            {TASKS[id].label}
          </Chip>
        ))}
      </div>
      <details className="group/all mt-4">
        <summary className="label inline-block text-muted underline decoration-line underline-offset-4 hover:text-ink">
          <span className="group-open/all:hidden">All {TASK_IDS.length} tasks</span>
          <span className="hidden group-open/all:inline">Fewer tasks</span>
        </summary>
        <div className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {TASK_GROUPS.map((group) => (
            <div key={group}>
              <h3 className="label text-faint">{group}</h3>
              <ul className="mt-2">
                {TASK_IDS.filter((id) => TASKS[id].group === group).map((id) => (
                  <li key={id}>
                    <button type="button" aria-pressed={task === id} onClick={() => pick(id)} className={`py-1 text-left text-sm transition-colors hover:text-accent ${task === id ? 'text-accent' : 'text-ink'}`}>
                      {TASKS[id].label} <span className="text-faint">{count(id)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </details>
      {(isTask(task) || q) && (
        <p className="mt-6 flex flex-wrap items-center gap-3 text-ink" role="status">
          <span>
            Showing tools {isTask(task) ? 'to ' : 'matching '}
            <strong className="font-semibold text-accent">{isTask(task) ? TASKS[task].label.charAt(0).toLowerCase() + TASKS[task].label.slice(1) : `“${q}”`}</strong>
          </span>
          <button type="button" onClick={() => setQuery({ task: null, q: null })} className="label border border-line px-2 py-1 text-muted hover:border-faint hover:text-ink">
            Clear ×
          </button>
        </p>
      )}
    </section>
  );
}
