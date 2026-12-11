import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode, type MutableRefObject } from "react";
import { createBrowserRouter, useLocation, useOutlet } from "react-router";
import { motion, AnimatePresence, MotionConfig, useIsPresent } from "@/lib/motion";
import { useLenis } from "./context/LenisContext";
// Home stays a static import — nothing to gain from lazily fetching the
// page almost every visit lands on first. Every other route is code-split
// via `lazy`, fetched only the first time its route is actually visited.
import Home from "./pages/Home";
import DrinkFloater from "./components/drinks/DrinkFloater";
import MobileMainNav from "./components/layout/MobileMainNav";
import MainNavigation from "../imports/MainNavigation";
import SiteFooter from "./components/layout/SiteFooter";
import TopBlur from "./components/layout/TopBlur";
import { NameMark } from "./components/layout/CornerMarks";
import { NAV_TOP_HOME } from "./navPosition";
import { INTRO_NAV_ANIMATION } from "./textReveal";

const PAGE_FADE_EASE = [0.45, 0, 0.55, 1] as const;
// Total crossfade window. Opacity keyframes below carve this into a quick
// fade, a held blank moment, and a quick fade — rather than a linear ramp.
const PAGE_FADE_DURATION = 0.45;

const pageFadeVariants = {
  initial: { opacity: 0 },
  // Stay invisible until 70% through, then fade in fast over the last 30%.
  animate: {
    opacity: [0, 0, 1],
    transition: { duration: PAGE_FADE_DURATION, times: [0, 0.7, 1], ease: PAGE_FADE_EASE },
  },
  // Fade out fast over the first 30%, then hold invisible for the rest.
  exit: {
    opacity: [1, 0, 0],
    transition: { duration: PAGE_FADE_DURATION, times: [0, 0.3, 1], ease: PAGE_FADE_EASE },
  },
};

function PageFade({
  children,
  exitScrollY,
}: {
  children: ReactNode;
  exitScrollY: MutableRefObject<number>;
}) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      className="page-content"
      variants={pageFadeVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={
        isPresent
          ? undefined
          : {
              // Freeze the outgoing page where the user left it while it
              // dissolves, so the incoming page can sit at the top underneath.
              position: "fixed",
              top: -exitScrollY.current,
              left: 0,
              right: 0,
              zIndex: 10,
              pointerEvents: "none",
            }
      }
    >
      {children}
      <SiteFooter />
    </motion.div>
  );
}

function RootLayout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();

  // Snapshot the scroll offset at the moment of navigation (before the
  // scroll-to-top below runs) so the exiting page can be pinned in place.
  const exitScrollY = useRef(0);
  const prevPathname = useRef(pathname);
  if (prevPathname.current !== pathname) {
    exitScrollY.current = window.scrollY;
    prevPathname.current = pathname;
  }

  // window.scrollTo alone only moves the native DOM position — Lenis's rAF
  // loop reapplies its own remembered scroll value a frame later, silently
  // undoing a plain scrollTo. Reset through Lenis itself so nothing fights
  // it back down; fall back to window.scrollTo before Lenis has mounted.
  const lenis = useLenis();
  useLayoutEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, lenis]);

  useEffect(() => {
    document.dispatchEvent(new CustomEvent("cursor:scale", { detail: 1 }));
  }, [pathname]);

  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // On the home page's first-ever visit, wait for Home's intro to start
  // before showing the nav — it fades in at full size and its labels run
  // the shared letter reveal. Other pages show it immediately.
  // With INTRO_NAV_ANIMATION off, the nav is simply there from the start.
  const [navReady, setNavReady] = useState(pathname !== "/" || !INTRO_NAV_ANIMATION);

  useEffect(() => {
    if (navReady) return;
    const handler = () => setNavReady(true);
    document.addEventListener("home:nav:expand", handler);
    return () => document.removeEventListener("home:nav:expand", handler);
  }, [navReady]);

  // Publishes MainNavigation's rendered right edge as a CSS var so other
  // fixed UI can stay a precise 16px clear of it — the pill's width is
  // content-driven, so this tracks the real DOM box instead of guessing.
  const mainNavShapeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isDesktop) return;
    const el = mainNavShapeRef.current;
    if (!el) return;
    const update = () => {
      document.documentElement.style.setProperty("--main-nav-right", `${el.getBoundingClientRect().right}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [isDesktop, navReady]);

  return (
    // Full motion for everyone — the OS reduced-motion setting is ignored.
    <MotionConfig reducedMotion="never">
      {isDesktop && (
        <motion.div
          initial={false}
          animate={{ opacity: navReady ? 1 : 0 }}
          // The pill itself just fades in at its full size; its labels then
          // run the shared letter reveal (see MainNavigation's ballExpand).
          // It sits at the same spot on every page (NAV_TOP_HOME).
          style={{ top: NAV_TOP_HOME }}
          transition={{ duration: 0.4, ease: [0.5, 0, 0.5, 1] }}
          className="hidden md:block fixed left-[16px] right-[16px] z-50"
        >
          <MainNavigation ref={mainNavShapeRef} ballExpand={navReady} />
        </motion.div>
      )}
      {/* "Abby Hart" corner text — persistent on every page, like the nav. */}
      <NameMark />
      <AnimatePresence initial={false}>
        <PageFade key={pathname} exitScrollY={exitScrollY}>
          {outlet}
        </PageFade>
      </AnimatePresence>
      {/* Progressive blur across the top of the viewport, under the nav. */}
      <TopBlur />
      <DrinkFloater />
      <MobileMainNav />
    </MotionConfig>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        Component: Home,
      },
      // HomeTest is a local-only scratch page (gitignored). The glob matches
      // nothing when the file is absent, so the route simply drops out of
      // builds made from the repo.
      ...Object.values(import.meta.glob<{ default: ComponentType }>("./pages/HomeTest.tsx")).map((load) => ({
        path: "/home-test",
        lazy: () => load().then((m) => ({ Component: m.default })),
      })),
      {
        path: "/project",
        lazy: () => import("./components/InteractiveWebpage").then(m => ({ Component: m.default })),
      },
      {
        path: "/casestudy/figma-rit",
        lazy: () => import("./pages/CasestudyFigmaRIT").then(m => ({ Component: m.default })),
      },
      {
        path: "/casestudy/aixels",
        lazy: () => import("./pages/CasestudyAixels").then(m => ({ Component: m.default })),
      },
      {
        path: "/casestudy/gentle-monster",
        lazy: () => import("./pages/CasestudyGentleMonster").then(m => ({ Component: m.default })),
      },
      {
        path: "/casestudy/fragrantica",
        lazy: () => import("./pages/CasestudyFragrantica").then(m => ({ Component: m.default })),
      },
      {
        path: "/casestudy/texas-mobile",
        lazy: () => import("./pages/CasestudyTexasMobile").then(m => ({ Component: m.default })),
      },
      {
        path: "/casestudy/capitol-aluminum",
        lazy: () => import("./pages/CasestudyCapitol").then(m => ({ Component: m.default })),
      },
      {
        path: "/about",
        lazy: () => import("./pages/About").then(m => ({ Component: m.default })),
      },
      {
        path: "/lab",
        lazy: () => import("./pages/Lab").then(m => ({ Component: m.default })),
      },
      {
        path: "/friends",
        lazy: () => import("./pages/Friends").then(m => ({ Component: m.default })),
      },
      {
        path: "/elsewhere",
        lazy: () => import("./pages/Elsewhere").then(m => ({ Component: m.default })),
      },
    ],
  },
]);