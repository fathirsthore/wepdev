import LiquidTabBar from "@/components/liquid-tabbar/LiquidTabBar";

/** Bottom nav mobile — sekarang memakai tab bar Liquid glass. */
export function GlobalBottomNav() {
  return (
    <div className="md:hidden">
      <LiquidTabBar />
    </div>
  );
}
