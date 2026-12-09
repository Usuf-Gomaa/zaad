import {
  isEditorialEnvironment,
  isAuthenticatedStaging,
} from "./content/editorial-mode";
// localized-ui
import { t as tr, useLanguage } from "./i18n";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  NavLink,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookOpen,
  CalendarDays,
  Footprints,
  Settings,
  WifiOff,
  ShieldCheck,
} from "lucide-react";
import { LanguageSelect } from "./components/LanguageSelect";
import { initializeLanguage } from "./i18n/preferences";

import { UpdatePanel } from "./pwa/UpdatePanel";

const FaqPage = React.lazy(() =>
  import("./features/faq/FaqPage").then((m) => ({ default: m.FaqPage })),
);
const SupportPage = React.lazy(() =>
  import("./features/support/SupportPage").then((m) => ({
    default: m.SupportPage,
  })),
);
import { db, seed, saves } from "./db";

const ReviewWorkspace = isEditorialEnvironment
  ? React.lazy(() => import("./features/review/ReviewWorkspace"))
  : null;
import "./styles/app.css";
import "@fontsource/noto-naskh-arabic/arabic-400.css";
import "@fontsource/noto-naskh-arabic/arabic-700.css";
import { modules } from "./app/modules";
import { RouteFrame } from "./components/RouteFrame";
import { StatusPanel } from "./components/StatusPanel";
const ModuleDirectory = React.lazy(
  () => import("./features/modules/ModuleDirectory"),
);
const UnavailableModule = React.lazy(
  () => import("./features/modules/UnavailableModule"),
);
const ReviewFaqPage = isEditorialEnvironment
  ? React.lazy(() => import("./features/review/ReviewFaqPage"))
  : null;
const Day = React.lazy(() => import("./features/planner/DayPage"));
const Duas = React.lazy(() => import("./features/duas/DuasPage"));
const Umrah = React.lazy(() => import("./features/umrah/UmrahPage"));
const More = React.lazy(() => import("./features/settings/MorePage"));
function App() {
  useLanguage();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [navError, setNavError] = useState(""),
    [online, setOnline] = useState(navigator.onLine),
    [locked, setLocked] = useState(false),
    [cached, setCached] = useState(false);
  const prefs = useLiveQuery(() => db.preferences.toArray(), []);
  useEffect(() => {
    saves
      .enqueue(seed)
      .then(initializeLanguage)
      .then(() => setReady(true))
      .catch((error: unknown) =>
        setError(
          error instanceof Error && error.message === "update.locked"
            ? "update.locked"
            : "تعذر فتح التخزين. تحقق من مساحة الجهاز وإعدادات المتصفح ثم أعد المحاولة.",
        ),
      );
    const on = () => setOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", on);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", on);
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme =
      prefs?.find((p) => p.id === "theme")?.value || "light";
    document.documentElement.style.fontSize =
      prefs?.find((p) => p.id === "scale")?.value || "18px";
  }, [prefs]);
  async function guardNavigation(e: React.MouseEvent) {
    const link = (e.target as HTMLElement).closest("a");
    if (
      !link ||
      link.target ||
      !link.getAttribute("href")?.startsWith("/") ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    e.preventDefault();
    window.dispatchEvent(new Event("zaad:flush"));
    try {
      await saves.drain();
      setNavError("");
      navigate(link.getAttribute("href")!);
    } catch {
      setNavError("تعذر حفظ الدعاء. انسخ النص ثم أعد المحاولة.");
    }
  }
  return (
    <>
      <div inert={locked} aria-busy={locked} onClickCapture={guardNavigation}>
        <a className="skip-link" href="#main-content">
          {tr("navigation.skip")}
        </a>
        <header>
          <NavLink className="brand" to="/">
            {tr(" زاد")}
            <span>{tr("رفيق رحلتك")}</span>
          </NavLink>
          <span className="connection">
            {online ? <ShieldCheck size={17} /> : <WifiOff size={17} />}{" "}
            {!online
              ? tr("دون اتصال")
              : isAuthenticatedStaging
                ? tr("staging.connection")
                : cached
                  ? tr("جاهز دون اتصال")
                  : tr("جارٍ تجهيز العمل دون اتصال")}
          </span>
          <LanguageSelect />
        </header>
        <main id="main-content" tabIndex={-1}>
          {ready && prefs && !prefs.some((p) => p.id === "onboarding") && (
            <aside className="notice">
              <h2>{tr("مرحباً بك في زاد")}</h2>
              <p>
                {tr(
                  " دعواتك وخطتك محفوظة على هذا الجهاز. انتظر \u00ABتم الحفظ\u00BB واحتفظ بنسخة احتياطية. متابعة المناسك شخصية والمحتوى العلمي قيد المراجعة. ",
                )}
              </p>
              <button
                onClick={() => {
                  void saves
                    .enqueue(() =>
                      db.preferences.put({ id: "onboarding", value: "seen" }),
                    )
                    .catch(() => setNavError("تعذر حفظ الإعداد"));
                }}
              >
                {tr(" تخطي التعريف ")}
              </button>
            </aside>
          )}
          {navError && <p role="alert">{tr(navError)}</p>}
          {error ? (
            <div>
              <p role="alert">{tr(error)}</p>
              <button onClick={() => location.reload()}>
                {tr("common.retry")}
              </button>
            </div>
          ) : !ready ? (
            <p>{tr("جارٍ فتح دفترك\u2026")}</p>
          ) : (
            <RouteFrame>
              <React.Suspense
                fallback={<StatusPanel kind="loading" title="route.loading" />}
              >
                <Routes>
                  <Route path="/modules" element={<ModuleDirectory />} />
                  {modules
                    .filter((module) => module.availability === "planned")
                    .map((module) => (
                      <Route
                        key={module.id}
                        path={module.path}
                        element={<UnavailableModule id={module.id} />}
                      />
                    ))}
                  <Route path="/" element={<Day />} />
                  <Route path="/duas" element={<Duas />} />
                  <Route path="/umrah" element={<Umrah />} />
                  <Route path="/more" element={<More />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/support" element={<SupportPage />} />
                  {isEditorialEnvironment && ReviewFaqPage && (
                    <Route
                      path="/review/faq"
                      element={
                        <React.Suspense
                          fallback={<p>{tr("جارٍ فتح مساحة المراجعة…")}</p>}
                        >
                          <ReviewFaqPage />
                        </React.Suspense>
                      }
                    />
                  )}
                  {isEditorialEnvironment && ReviewWorkspace && (
                    <Route
                      path="/review"
                      element={
                        <React.Suspense
                          fallback={<p>{tr("جارٍ فتح مساحة المراجعة\u2026")}</p>}
                        >
                          <ReviewWorkspace />
                        </React.Suspense>
                      }
                    />
                  )}
                  <Route
                    path="*"
                    element={
                      <p>
                        {tr(" الصفحة غير موجودة ")}
                        <NavLink to="/">{tr("العودة ليومي")}</NavLink>
                      </p>
                    }
                  />
                </Routes>
              </React.Suspense>
            </RouteFrame>
          )}
        </main>
        <nav className="bottom" aria-label={tr("التنقل الرئيسي")}>
          {[
            ["/", tr("يومي"), CalendarDays],
            ["/duas", tr("دعواتي"), BookOpen],
            ["/umrah", tr("مناسك العمرة"), Footprints],
            ["/more", tr("المزيد"), Settings],
          ].map(([path, label, Icon]) => (
            <NavLink key={String(path)} to={String(path)} end>
              {React.createElement(Icon, { size: 22 })}
              {String(label)}
            </NavLink>
          ))}
        </nav>
      </div>
      <UpdatePanel onLock={setLocked} onReady={setCached} />
    </>
  );
}
const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  );
