import { Flame, Sparkles, Star, Heart } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/queries/scripts";
import { getUserDashboardSections } from "@/lib/queries/dashboard";
import { Hero } from "@/components/public/hero";
import { StatsBar } from "@/components/public/stats-bar";
import { CategoryGrid } from "@/components/public/category-grid";
import { ScriptSection } from "@/components/public/script-section";
import BannerVideo from "@/components/banner-video";
import { Faq } from "@/components/public/faq";
import { DownloaderPromo } from "@/components/public/downloader-promo";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [categories, sections, statsRes, usersRes, codeRes] = await Promise.all([
    getCategories(supabase),
    getUserDashboardSections(supabase, user?.id ?? null),
    supabase.from("scripts").select("download_count").eq("status", "published"),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("code_snippets").select("id", { count: "exact", head: true }).eq("status", "published"),
  ]);

  const totalDownloads = (statsRes.data ?? []).reduce(
    (sum, row) => sum + (row.download_count ?? 0),
    0
  );

  return (
    <>
      <Hero />
      <section className="mx-auto max-w-7xl px-4 pt-6">
        <BannerVideo variant="hero" />
      </section>
      <DownloaderPromo />
      <StatsBar
        totalScripts={(statsRes.data ?? []).length}
        totalDownloads={totalDownloads}
        totalUsers={usersRes.count ?? 0}
        totalCode={codeRes.count ?? 0}
      />

      <ScriptSection
        title="Trending"
        icon={<Flame size={18} className="text-danger" />}
        scripts={sections.trending}
        viewAllHref="/search?sort=popular"
        hot
      />
      <ScriptSection
        title="New Release"
        icon={<Sparkles size={18} className="text-signal" />}
        scripts={sections.newRelease}
        viewAllHref="/search?sort=newest"
      />
      <ScriptSection
        title="Most Downloaded"
        icon={<Star size={18} className="text-accent" />}
        scripts={sections.mostDownloaded}
        viewAllHref="/search?sort=downloads"
      />
      <ScriptSection
        title="Recommended"
        icon={<Heart size={18} className="text-danger" />}
        scripts={sections.recommended}
        viewAllHref="/search"
      />

      <CategoryGrid categories={categories} />
      <Faq />
    </>
  );
}
