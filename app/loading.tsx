
export default function RootLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading"
      className="relative min-h-screen overflow-hidden bg-[#080D1C] px-4 py-6 text-white"
    >
      {/* Background bubbles */}
      <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="pointer-events-none absolute top-[40%] -left-24 h-56 w-56 rounded-full bg-purple-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl space-y-8">

        {/* Navbar */}
        <header className="flex items-center justify-between">
          <div className="h-8 w-32 rounded-full bg-white/10 animate-pulse" />
          <div className="h-10 w-10 rounded-full border border-white/20 bg-white/10 backdrop-blur-xl animate-pulse" />
        </header>

        {/* Hero Glass */}
        <section className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/[0.08] p-6 shadow-xl backdrop-blur-xl sm:p-10">

          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/20 bg-blue-300/10 blur-sm" />

          <div className="relative space-y-5">
            <div className="h-5 w-28 rounded-full bg-white/20 animate-pulse" />

            <div className="h-9 w-3/4 max-w-md rounded-xl bg-white/20 animate-pulse" />

            <div className="h-3 w-full max-w-sm rounded-full bg-white/10 animate-pulse" />

            <div className="h-3 w-2/3 rounded-full bg-white/10 animate-pulse" />

            <div className="h-11 w-36 rounded-full border border-white/20 bg-white/10 animate-pulse" />
          </div>
        </section>

        {/* Content */}
        <section className="space-y-5">
          <div className="h-6 w-36 rounded-lg bg-white/15 animate-pulse" />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <article
                key={i}
                className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] p-3 shadow-lg backdrop-blur-lg"
              >
                <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-white/10 animate-pulse">
                  <div className="absolute bottom-2 right-2 h-8 w-8 rounded-full border border-white/30 bg-white/20" />
                </div>

                <div className="mt-4 h-3 w-3/4 rounded-full bg-white/20 animate-pulse" />

                <div className="mt-3 h-2 w-1/2 rounded-full bg-white/10 animate-pulse" />
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
