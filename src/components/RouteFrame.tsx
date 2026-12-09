import { Component, type ReactNode, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage, t } from "../i18n";
import { saves } from "../db";
import { checkUpdateGuards } from "../pwa/write-barrier";
import { StatusPanel } from "./StatusPanel";
function FailedRoute() {
  const [blocked, setBlocked] = useState(false);
  useLanguage();
  async function reload() {
    try {
      window.dispatchEvent(new Event("zaad:flush"));
      await saves.drain();
      await checkUpdateGuards();
      location.reload();
    } catch {
      setBlocked(true);
    }
  }
  return (
    <>
      <StatusPanel
        kind="error"
        title="route.error.title"
        message="route.error.body"
        retry={() => void reload()}
      />
      {blocked && <p role="alert">{t("route.error.pending")}</p>}
    </>
  );
}
class Boundary extends Component<
  { children: ReactNode; locale: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <FailedRoute /> : this.props.children;
  }
}
export function RouteFrame({ children }: { children: ReactNode }) {
  const locale = useLanguage();
  const { pathname } = useLocation();
  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main) return;
    const observer = new MutationObserver(focus);
    function focus() {
      const heading = main?.querySelector<HTMLElement>("h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
        observer.disconnect();
      }
    }
    observer.observe(main, { childList: true, subtree: true });
    focus();
    return () => observer.disconnect();
  }, [pathname]);
  return (
    <Boundary key={pathname} locale={locale}>
      {children}
    </Boundary>
  );
}
