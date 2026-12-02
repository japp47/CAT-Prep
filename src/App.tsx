import { lazy, Suspense, useEffect } from "react";
import { createBrowserRouter, createRoutesFromElements, Outlet, Route, useLocation, useRouteError } from "react-router-dom";
import { isStaleChunk, reloadOnce, staleUrl } from "./lib/reload";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { canonicalUrl } from "./lib/domain";
import { setDescription, setNoindex } from "./lib/meta";
import { isPersonalPath } from "./lib/seo";
import { whenIdle } from "./lib/idle";
import { API_ENABLED } from "./lib/api";

// Each page loads when it is first opened, so the first visit downloads only the shell and the home page.
// The pages in the phone's bottom bar are fetched once the browser is idle, so they open without a wait.
const load = {
  today: () => import("./pages/Today"),
  practice: () => import("./pages/practice/Hub"),
  progress: () => import("./pages/Progress"),
};
const Errors = lazy(() => import("./pages/Errors"));
const Exams = lazy(() => import("./pages/Exams"));
const GuideList = lazy(() => import("./pages/Guides").then((m) => ({ default: m.GuideList })));
const GuidePage = lazy(() => import("./pages/Guides").then((m) => ({ default: m.GuidePage })));
const Plan = lazy(() => import("./pages/Plan"));
const PracticeHub = lazy(load.practice);
const Library = lazy(() => import("./pages/practice/Library"));
const RcPlayer = lazy(() => import("./pages/practice/RcPlayer"));
const ArticleNew = lazy(() => import("./pages/practice/ArticleNew"));
const ArticlePractice = lazy(() => import("./pages/practice/ArticlePractice"));
const LrPlayer = lazy(() => import("./pages/practice/LrPlayer"));
const Redo = lazy(() => import("./pages/practice/Redo"));
const Sectional = lazy(() => import("./pages/practice/Sectional"));
const SectionalReview = lazy(() => import("./pages/practice/Sectional").then((m) => ({ default: m.SectionalReview })));
const SpeedTest = lazy(() => import("./pages/practice/SpeedTest"));
const VaPlayer = lazy(() => import("./pages/practice/VaPlayer"));
const CrPlayer = lazy(() => import("./pages/practice/CrPlayer"));
const ClueDrill = lazy(() => import("./pages/practice/ClueDrill"));
const MustCould = lazy(() => import("./pages/practice/MustCould"));
const FirstMove = lazy(() => import("./pages/practice/FirstMove"));
const Arena = lazy(() => import("./pages/practice/Arena"));
const Replay = lazy(() => import("./pages/practice/Replay"));
const ReplayPlayer = lazy(() => import("./pages/practice/ReplayPlayer"));
const Progress = lazy(load.progress);
const Roadmap = lazy(() => import("./pages/Roadmap"));
const Section = lazy(() => import("./pages/Section"));
const Settings = lazy(() => import("./pages/Settings"));
const Stories = lazy(() => import("./pages/Stories"));
const Today = lazy(load.today);
const Updates = lazy(() => import("./pages/Updates"));
const Words = lazy(() => import("./pages/Words"));
const Journal = lazy(() => import("./pages/Journal"));
const MockReview = lazy(() => import("./pages/tracker/MockReview"));
const Review = lazy(() => import("./pages/Review"));
const History = lazy(() => import("./pages/History"));
const SignIn = lazy(() => import("./pages/SignIn"));
const You = lazy(() => import("./pages/You"));
const Admin = lazy(() => import("./pages/Admin"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Contact = lazy(() => import("./pages/Contact"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const Extension = lazy(() => import("./pages/Extension"));
const Setup = lazy(() => import("./pages/Setup"));
// The extension's side panel (F53, D110): its own slim frame, loaded only there.
const PanelLayout = lazy(() => import("./pages/panel/PanelLayout"));
const PanelHome = lazy(() => import("./pages/panel/PanelHome"));
const PanelArticle = lazy(() => import("./pages/panel/PanelArticle"));
const PanelWords = lazy(() => import("./pages/panel/PanelWords"));
// Only in builds with the API on: where a scanned link code lands (B4).
const LinkPage = API_ENABLED ? lazy(() => import("./pages/Link")) : null;

const TITLES: Record<string, string> = {
  "/": "99ile: free CAT prep", "/today": "Today", "/plan": "Plan and time", "/practice": "Practice", "/varc/practice": "VARC practice", "/dilr/practice": "DILR practice", "/quant/practice": "Quant practice", "/practice/library": "RC library", "/practice/sectional": "VARC sectional", "/practice/va": "VA drill", "/practice/cr": "Critical reasoning drill", "/practice/speed": "Reading speed test", "/practice/redo": "Redo queue", "/practice/arena": "Set Selection Arena", "/practice/replay": "DILR replay", "/varc": "VARC", "/dilr": "DILR", "/quant": "Quant",
  "/progress": "Progress", "/progress/mock-review": "Analyse a mock", "/review": "Weekly review", "/errors": "Error log", "/words": "Words", "/journal": "Reading journal", "/updates": "Important updates", "/exams": "CAT and other exams",
  "/guides": "Guides", "/stories": "Topper stories", "/roadmap": "What's coming", "/settings": "Settings", "/link": "Link this device", "/privacy": "Privacy", "/contact": "Contact us",
  "/extension": "The 99ile extension", "/setup": "Make your plan", "/panel": "99ile", "/panel/article": "Make an RC set", "/panel/words": "Save a word",
};

function Title() {
  const { pathname } = useLocation();
  useEffect(() => {
    const t = TITLES[pathname] ?? (pathname.startsWith("/guides/") ? "Guide" : pathname.startsWith("/panel/article/") ? "RC practice" : pathname.startsWith("/practice/rc/") ? "RC practice" : pathname.startsWith("/practice/lr/") ? "LR practice" : pathname.startsWith("/progress/mock-review/") ? "Mock review" : pathname.startsWith("/review/") ? "Weekly review" : "");
    document.title = t && pathname !== "/" ? t + " · 99ile" : TITLES["/"];
    setNoindex(isPersonalPath(pathname));
    setDescription(); // back to the site's own; a page that has its own (a guide) sets it after this runs
    // One address per page for search engines, whichever address it was reached by (99ile.in is the only real one).
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = canonicalUrl(pathname);
  }, [pathname]);
  return null;
}

/**
 * Fetches the bottom-bar pages in advance, once the page in front of the student has loaded and the browser is idle,
 * so they never compete with it for a slow connection. Skipped with Data Saver on or on 2G.
 */
function usePreload() {
  useEffect(() => {
    const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || /2g/.test(net?.effectiveType ?? "")) return;
    return whenIdle(() => { load.today(); load.practice(); load.progress(); }, 4000);
  }, []);
}

/**
 * Counts each page opened (D5, `lib/usage.ts`): totals per day, no ids. The module loads on the first page change
 * after idle, so it never joins the first download.
 */
function usePageCount() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!API_ENABLED) return;
    return whenIdle(() => { void import("./lib/usage").then((m) => m.countPage(pathname)); }, 1000);
  }, [pathname]);
}

function App() {
  usePreload();
  usePageCount();
  return (
    <>
      <Title />
      <Outlet />
    </>
  );
}

/**
 * When a page fails to render. A code file that failed to load means a deploy happened while the tab was open: reload
 * once and the new version opens (lib/reload.ts). Anything else gets a plain page with a way out, never the router's
 * "Unexpected Application Error". Plain markup and inline-light classes: it must work even when other files do not load.
 */
function RouteError() {
  const err = useRouteError();
  const stale = isStaleChunk(err);
  const reloading = stale && reloadOnce(Date.now(), staleUrl(err));
  if (reloading) return <p className="p-6 text-base text-muted-foreground">Loading the new version of 99ile…</p>;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6 py-10">
      <h1 className="text-title font-bold">{stale ? "99ile was just updated" : "Something went wrong"}</h1>
      <p className="text-base text-foreground/85">{stale ? "This page is from the version before. Reload to open the new one; your progress is safe on this device." : "This page could not open. Your progress is safe on this device. Reload, or go back to the home page."}</p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => { const u = staleUrl(err); if (u) void fetch(u, { cache: "reload" }).finally(() => location.reload()); else location.reload(); }} className="h-11 rounded-md bg-primary px-5 text-base font-semibold text-primary-foreground">Reload</button>
        <a href="/" className="text-base font-medium text-primary underline underline-offset-4">Home</a>
      </div>
    </main>
  );
}

export const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<App />} errorElement={<RouteError />}>
    <Route path="panel" element={<Suspense fallback={null}><PanelLayout /></Suspense>}>
      <Route index element={<PanelHome />} />
      <Route path="article" element={<PanelArticle />} />
      <Route path="article/:id" element={<ArticlePractice />} />
      <Route path="words" element={<PanelWords />} />
    </Route>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="today" element={<Today />} />
      <Route path="plan" element={<Plan />} />
      <Route path="practice" element={<PracticeHub />} />
      <Route path=":sec/practice" element={<PracticeHub />} />
      <Route path="practice/library" element={<Library />} />
      <Route path="practice/rc/:id" element={<RcPlayer />} />
      <Route path="practice/article" element={<ArticleNew />} />
      <Route path="practice/article/:id" element={<ArticlePractice />} />
      <Route path="practice/lr/:id" element={<LrPlayer />} />
      <Route path="practice/va" element={<VaPlayer />} />
      <Route path="practice/cr" element={<CrPlayer />} />
      <Route path="practice/clues" element={<ClueDrill />} />
      <Route path="practice/must-could" element={<MustCould />} />
      <Route path="practice/first-move" element={<FirstMove />} />
      <Route path="practice/arena" element={<Arena />} />
      <Route path="practice/replay" element={<Replay />} />
      <Route path="practice/replay/:id" element={<ReplayPlayer />} />
      <Route path="practice/speed" element={<SpeedTest />} />
      <Route path="practice/redo" element={<Redo />} />
      <Route path="practice/sectional" element={<Sectional />} />
      <Route path="practice/sectional/:id" element={<SectionalReview />} />
      <Route path="progress" element={<Progress />} />
      <Route path="progress/mock-review" element={<MockReview />} />
      <Route path="progress/mock-review/:id" element={<MockReview />} />
      <Route path="review" element={<Review />} />
      <Route path="review/:monday" element={<Review />} />
      <Route path="history" element={<History />} />
      <Route path="signin" element={<SignIn />} />
      <Route path="you" element={<You />} />
      <Route path="admin" element={<Admin />} />
      <Route path="errors" element={<Errors />} />
      <Route path="words" element={<Words />} />
      <Route path="journal" element={<Journal />} />
      <Route path="updates" element={<Updates />} />
      <Route path="exams" element={<Exams />} />
      <Route path="guides" element={<GuideList />} />
      <Route path="guides/:id" element={<GuidePage />} />
      <Route path="stories" element={<Stories />} />
      <Route path="roadmap" element={<Roadmap />} />
      <Route path="settings" element={<Settings />} />
      <Route path="contact" element={<Contact />} />
      <Route path="privacy" element={<Privacy />} />
      <Route path="unsubscribe" element={<Unsubscribe />} />
      <Route path="extension" element={<Extension />} />
      <Route path="setup" element={<Setup />} />
      {LinkPage && <Route path="link" element={<LinkPage />} />}
      <Route path=":id" element={<Section />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Route>,
), {
  basename: import.meta.env.BASE_URL,
  future: { v7_relativeSplatPath: true },
});
