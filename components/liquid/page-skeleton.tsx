/** Kerangka halaman yang tampil seketika saat pindah menu. */
export function PageSkeleton({ padded = true }: { padded?: boolean }) {
  return (
    <div
      className={padded ? "mx-auto max-w-7xl px-4 py-6 space-y-6" : "space-y-6"}
      role="status"
      aria-busy="true"
      aria-label="Memuat halaman"
    >
      <div className="lg-skel h-40 md:h-56 w-full" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="lg-skel lg-skel--round aspect-square w-full max-w-[200px] mx-auto" />
        ))}
      </div>
      <div className="lg-skel h-28 w-full" />
    </div>
  );
}
