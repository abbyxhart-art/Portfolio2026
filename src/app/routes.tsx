import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type MutableRefObject } from "react";
import { createBrowserRouter, useLocation, useOutlet } from "react-router";
import { motion, AnimatePresence, useIsPresent } from "@/lib/motion";
import { useLenis } from "./context/LenisContext";
// Home stays a static import — it's the page almost every visit lands on
// first, so there's nothing to gain (and a loading flash to lose) from
// lazily fetching it. Every other route below is code-split via the data
// router's `lazy` field: react-router fetches and caches each page's chunk
// only the first time its route is actually visited, instead of every page
// (case studies included) shipping in one bundle regardless of which page
// a visitor ever opens.
import Home from "./pages/Home";
import DrinkFloater from "./components/drinks/DrinkFloater";
import Footer from "./components/layout/Footer";
import MobileMainNav from "./components/layout/MobileMainNav";
import MainNavigation from "../imports/MainNavigation";
import { NAV_TOP_REST } from "./navPosition";

const PAGE_FADE_EASE = [0.45, 0, 0.55, 1] as const;
// Total crossfade window. Opacity keyframes below carve this into a quick
// fade, a held blank moment, and a quick fade — rather than a linear ramp.
const PAGE_FADE_DURATION = 0.6;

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
              // Freeze the outgoing page exactly where the user left it while
              // it dissolves, so the incoming page can sit at the top underneath.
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

  // window.scrollTo alone only moves the native DOM scroll position — Lenis
  // (mounted once for the whole app, see LenisProvider) keeps its own
  // internal target/animated scroll state, and its rAF loop reapplies that
  // remembered value a frame later, silently undoing a plain scrollTo. Reset
  // through Lenis itself so nothing fights it back down; fall back to
  // window.scrollTo for the brief window before Lenis has mounted.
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

  // On the home page's first-ever visit, wait for the hero headline's icon
  // to start expanding before showing the nav at all — it appears as a ball
  // and morphs into the full pill (MainNavigation's `ballExpand`) in
  // lockstep with that same expand. On all other pages (or return visits),
  // show immediately, already expanded. Nav itself never moves — only the
  // hero text/card (Home.tsx) get lowered-then-risen.
  const [navReady, setNavReady] = useState(pathname !== "/");

  useEffect(() => {
    if (navReady) return;
    const handler = () => setNavReady(true);
    document.addEventListener("home:nav:expand", handler);
    return () => document.removeEventListener("home:nav:expand", handler);
  }, [navReady]);

  // Publishes MainNavigation's actual rendered right edge as a CSS var so
  // other fixed-position UI (e.g. each casestudy page's content area) can
  // stay a precise 16px clear of it — the pill's width is content-driven
  // ("Lab" count badge + "About", both variable), so this tracks the real
  // DOM box instead of guessing a static px value.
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
    <>
      {isDesktop && (
        <motion.div
          initial={false}
          animate={{ opacity: navReady ? 1 : 0 }}
          // Pops visible fast right as the ball starts expanding — the pill
          // morph itself (below) is what actually takes the visible time,
          // not this fade. Nav sits at a constant position — no scroll-linked
          // movement.
          transition={{ duration: 0.15, ease: [0.5, 0, 0.5, 1] }}
          className="hidden md:block fixed left-[24px] right-[24px] z-50"
          style={{ top: NAV_TOP_REST }}
        >
          <MainNavigation ref={mainNavShapeRef} ballExpand={navReady} />
        </motion.div>
      )}
      <AnimatePresence initial={false}>
        <PageFade key={pathname} exitScrollY={exitScrollY}>
          {outlet}
          {/* Extra scroll distance required before the footer reveal
              triggers — Footer itself is `position: fixed` and doesn't
              occupy flow space, so this is the only thing standing between
              the page's real content and the bottom-of-document check. */}
          <div aria-hidden="true" style={{ height: "40vh" }} />
          <Footer />
        </PageFade>
      </AnimatePresence>
      <DrinkFloater />
      <MobileMainNav />
    </>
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
      {
        path: "/home-test",
        lazy: () => import("./pages/HomeTest").then(m => ({ Component: m.default })),
      },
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
        lazy: () => import("./pages/Booth").then(m => ({ Component: m.default })),
      },
    ],
  },
]);