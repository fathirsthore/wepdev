import { formatCount } from "@/lib/storage";
import { StatBubbles } from "@/components/liquid/stat-bubbles";

export function StatsBar({
  totalScripts,
  totalDownloads,
  totalUsers,
  totalCode,
}: {
  totalScripts: number;
  totalDownloads: number;
  totalUsers: number;
  totalCode: number;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <StatBubbles
        items={[
          { label: "scripts", value: formatCount(totalScripts) },
          { label: "users", value: formatCount(totalUsers) },
          { label: "downloads", value: formatCount(totalDownloads) },
          { label: "code", value: formatCount(totalCode) },
        ]}
      />
    </section>
  );
}
