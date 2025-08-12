import KanbanBoard from "./components/KanbanBoard";

const App = () => {
  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <header className="sticky top-0 z-40 bg-mainBackgroundColor/90 backdrop-blur border-b border-columnBackgroundColor">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-wide">FlowBoard</h1>
          <nav className="flex items-center gap-4 text-sm opacity-80">
            <a
              href="#"
              className="hover:text-rose-400"
              onClick={(e) => e.preventDefault()}
            >
              Boards
            </a>
            <a
              href="#"
              className="hover:text-rose-400"
              onClick={(e) => e.preventDefault()}
            >
              Templates
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <KanbanBoard />
      </main>

      <footer className="border-t border-columnBackgroundColor bg-mainBackgroundColor">
        <div className="max-w-7xl mx-auto px-6 py-4 text-sm flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="opacity-80">
            © {new Date().getFullYear()} FlowBoard
          </span>
          <span className="opacity-80">
            Developed by{" "}
            <a
              href="https://github.com/Nabin2060"
              target="_blank"
              rel="noreferrer"
              className="text-rose-400 hover:underline"
            >
              Follow-github
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
