import "./App.css";
import { Editor } from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";
import { useEffect, useMemo, useRef, useState } from "react";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";

const getInitials = (username) =>
  username
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const App = () => {
  const editorRef = useRef(null);
  const [username, setUsername] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("username") || "";
  });
  const [users, setUsers] = useState([]);

  const ydoc = useMemo(() => new Y.Doc(), []);
  const yText = useMemo(() => ydoc.getText("monaco"), [ydoc]);

  const handleMount = (editor) => {
    editorRef.current = editor;
    new MonacoBinding(yText, editor.getModel(), new Set([editor]));
  };

  useEffect(() => {
    if (!username) return undefined;

    const provider = new SocketIOProvider(
      "http://localhost:3000",
      "monaco",
      ydoc,
      { autoConnect: true },
    );

    const updateUsers = () => {
      const states = Array.from(provider.awareness.getStates().values());
      setUsers(
        states
          .filter((state) => state.user?.username)
          .map((state) => state.user),
      );
    };

    provider.awareness.setLocalStateField("user", { username });
    updateUsers();
    provider.awareness.on("change", updateUsers);

    const handleBeforeUnload = () => {
      provider.awareness.setLocalStateField("user", null);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      provider.awareness.off("change", updateUsers);
      provider.disconnect();
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [username, ydoc]);

  const handleJoin = (event) => {
    event.preventDefault();
    const nextUsername = event.currentTarget.username.value.trim();
    if (!nextUsername) return;

    setUsername(nextUsername);
    const params = new URLSearchParams({ username: nextUsername });
    window.history.pushState({}, "", `?${params.toString()}`);
  };

  if (!username) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b0d12] px-5 py-12 text-[#f4f4f5]">
        <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-sky-500/[0.07] blur-3xl" />

        <div className="relative grid w-full max-w-5xl gap-12 md:grid-cols-[1fr_390px] md:items-center md:gap-16">
          <section>
            <div className="mb-12 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] font-mono text-sm font-semibold text-indigo-300">
                {"</>"}
              </div>
              <span className="text-sm font-semibold tracking-wide text-zinc-200">
                CollabCode
              </span>
            </div>

            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
              A shared space for your team
            </p>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              Good ideas are better when you build them together.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-zinc-400">
              Join the workspace and edit the same code in real time. Simple,
              focused, and ready for your next idea.
            </p>
            <div className="mt-9 flex items-center gap-3 text-sm text-zinc-500">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              One shared JavaScript workspace
            </div>
          </section>

          <form
            onSubmit={handleJoin}
            className="rounded-2xl border border-white/10 bg-[#12151d]/90 p-6 shadow-2xl shadow-black/30 sm:p-8"
          >
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-white">
                Join the session
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Choose a name so your teammates know who’s in the editor.
              </p>
            </div>

            <label
              htmlFor="username"
              className="mb-2 block text-sm font-medium text-zinc-300"
            >
              Your name
            </label>
            <input
              id="username"
              type="text"
              name="username"
              placeholder="e.g. Alex Morgan"
              autoComplete="name"
              required
              maxLength={32}
              className="w-full rounded-lg border border-white/10 bg-[#0b0d12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/70 focus:ring-4 focus:ring-indigo-400/10"
            />
            <button
              type="submit"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-400/20"
            >
              Enter workspace
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col gap-3 bg-[#0b0d12] p-3 text-zinc-200 sm:p-5 md:h-screen md:min-h-[640px]">
      <header className="flex min-h-14 shrink-0 items-center justify-between rounded-xl border border-white/[0.07] bg-[#12151d] px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 font-mono text-xs font-semibold text-indigo-300">
            {"</>"}
          </div>
          <span className="hidden text-sm font-semibold text-zinc-100 sm:block">
            CollabCode
          </span>
          <span className="hidden h-5 w-px bg-white/10 sm:block" />
          <span className="truncate text-sm text-zinc-400">
            Untitled workspace
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-400 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Shared session
          </span>
          <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-xs text-zinc-400">
            JavaScript
          </span>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
        <aside className="flex shrink-0 flex-col overflow-hidden rounded-xl border border-white/[0.07] bg-[#12151d] md:w-64">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-4">
            <h2 className="text-sm font-semibold text-zinc-100">People</h2>
            <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-400">
              {users.length}
            </span>
          </div>

          <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-400/15 text-xs font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-300/20">
              {getInitials(username)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-200">
                {username}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">You</p>
            </div>
            <span
              className="h-2 w-2 rounded-full bg-emerald-400"
              aria-label="Online"
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
              In this workspace
            </p>
            {users.length > 0 ? (
              <ul className="space-y-1">
                {users.map((user, index) => (
                  <li
                    key={`${user.username}-${index}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-700/70 text-[11px] font-medium text-zinc-300">
                      {getInitials(user.username)}
                    </div>
                    <span className="truncate text-sm text-zinc-400">
                      {user.username}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-2 py-3 text-xs leading-5 text-zinc-500">
                Waiting for people to join…
              </p>
            )}
          </div>

          <div className="border-t border-white/[0.07] px-4 py-3 text-xs text-zinc-600">
            Everyone shares the same editor
          </div>
        </aside>

        <section className="flex min-h-[65vh] min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/[0.07] bg-[#12151d] md:min-h-0">
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/[0.07] px-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-zinc-600">workspace</span>
              <span className="text-zinc-700">/</span>
              <span className="font-mono text-zinc-300">index.js</span>
            </div>
            <span className="text-xs text-zinc-600">Room: monaco</span>
          </div>

          <div className="min-h-0 flex-1 bg-[#1e1e1e]">
            <Editor
              height="100%"
              language="javascript"
              theme="vs-dark"
              onMount={handleMount}
              options={{
                automaticLayout: true,
                fontSize: 14,
                minimap: { enabled: false },
                padding: { top: 18, bottom: 18 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
              }}
            />
          </div>

          <footer className="flex h-9 shrink-0 items-center justify-between border-t border-white/[0.07] px-4 text-[11px] text-zinc-500">
            <span>JavaScript</span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Changes sync live
            </span>
          </footer>
        </section>
      </div>
    </main>
  );
};

export default App;
