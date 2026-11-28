"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowDownRight,
  ArrowRight,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import styles from "./page.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const months = [
  { label: "Jan", value: 0.26 },
  { label: "Feb", value: 0.34 },
  { label: "Mar", value: 0.21 },
  { label: "Apr", value: 0.46 },
  { label: "May", value: 0.58 },
  { label: "Jun", value: 0.51 },
  { label: "Jul", value: 0.7 },
  { label: "Aug", value: 0.64 },
  { label: "Sep", value: 0.81 },
  { label: "Oct", value: 0.74 },
  { label: "Nov", value: 0.55 },
  { label: "Dec", value: 0.41 },
];

export default function HomePage() {
  const rootRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const reducedRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      reducedRef.current = reduced;

      let raf = (time: number) => {
        lenisRef.current?.raf(time * 1000);
      };

      if (!reduced) {
        const lenis = new Lenis({
          duration: 1.05,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 0.9,
          touchMultiplier: 1.5,
        });
        lenisRef.current = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
      }

      // Reading progress + condensed navigation
      if (progressRef.current) {
        ScrollTrigger.create({
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            gsap.set(progressRef.current, { scaleX: self.progress });
          },
        });
      }
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top -60",
        end: "bottom bottom",
        onToggle: (self) => {
          headerRef.current?.classList.toggle(styles.navCondensed, self.isActive);
        },
      });

      if (reduced) return;

      // Hero timeline
      const hero = gsap.timeline({ defaults: { ease: "power3.out" } });
      hero
        .from("[data-anim='kicker']", { y: 12, opacity: 0, duration: 0.6 })
        .from("[data-anim='line']", { yPercent: 112, duration: 1.05, stagger: 0.09 }, "-=0.34")
        .from("[data-anim='lede']", { y: 16, opacity: 0, duration: 0.7 }, "-=0.72")
        .from("[data-anim-group='actions'] > *", { y: 12, opacity: 0, duration: 0.5, stagger: 0.07 }, "-=0.52")
        .from("[data-anim-group='spec'] > div", { y: 10, opacity: 0, duration: 0.5, stagger: 0.06 }, "-=0.42")
        .from("[data-anim='panel']", { y: 28, opacity: 0, duration: 0.9, ease: "power3.out" }, "-=1.15")
        .from("[data-anim='panel-row']", { y: 10, opacity: 0, duration: 0.45, stagger: 0.07 }, "-=0.6");

      // Chart draw-in
      const line = rootRef.current?.querySelector<SVGPathElement>("[data-chart='line']");
      if (line) {
        const length = line.getTotalLength();
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
        gsap.set("[data-chart='point']", { scale: 0, transformOrigin: "50% 50%" });
        hero
          .to(line, { strokeDashoffset: 0, duration: 1.7, ease: "power2.inOut" }, "-=0.6")
          .fromTo("[data-chart='area']", { opacity: 0 }, { opacity: 1, duration: 0.9 }, "-=1.2")
          .to("[data-chart='point']", { scale: 1, duration: 0.45, ease: "back.out(2)" }, "-=0.55");
      }

      // Number counters
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((element) => {
        const target = Number(element.dataset.count ?? "0");
        const counter = { value: 0 };
        gsap.fromTo(
          counter,
          { value: 0 },
          {
            value: target,
            duration: 1.5,
            ease: "power2.out",
            snap: { value: 1 },
            immediateRender: false,
            onUpdate: () => {
              element.textContent = Math.round(counter.value).toLocaleString("en-IN");
            },
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
          },
        );
      });

      // Section reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 26,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        });
      });

      // Ledger mini-visuals
      gsap.from("[data-anim='grid-row']", {
        y: 8,
        opacity: 0,
        duration: 0.45,
        stagger: 0.07,
        ease: "power2.out",
        immediateRender: false,
        scrollTrigger: { trigger: "[data-anim-group='grid']", start: "top 90%", once: true },
      });
      gsap.from("[data-anim-group='bars'] i", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.9,
        stagger: 0.09,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: { trigger: "[data-anim-group='bars']", start: "top 90%", once: true },
      });
      gsap.from("[data-anim='hit']", {
        x: -10,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out",
        immediateRender: false,
        scrollTrigger: { trigger: "[data-anim-group='search']", start: "top 90%", once: true },
      });

      // Renewal horizon: bars grow with scroll
      gsap.set("[data-anim-group='horizon'] i", { scaleY: 0, transformOrigin: "bottom center" });
      gsap.to("[data-anim-group='horizon'] i", {
        scaleY: 1,
        duration: 1,
        ease: "none",
        stagger: { each: 0.035, from: "start" },
        scrollTrigger: {
          trigger: "[data-anim-group='horizon']",
          start: "top 78%",
          end: "bottom 62%",
          scrub: 0.6,
        },
      });

      return () => {
        gsap.ticker.remove(raf);
        lenisRef.current?.destroy();
        lenisRef.current = null;
      };
    },
    { scope: rootRef },
  );

  function handleAnchor(event: MouseEvent<HTMLAnchorElement>) {
    const href = event.currentTarget.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    setMenuOpen(false);
    const element = target as HTMLElement;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(element, { offset: -88, duration: 1.15 });
    } else {
      element.scrollIntoView({ behavior: reducedRef.current ? "auto" : "smooth", block: "start" });
    }
  }

  function closeMenu() {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }

  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !menuRef.current?.contains(target) &&
        !menuButtonRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    };
    const desktop = window.matchMedia("(min-width: 761px)");
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  return (
    <main className={styles.site} ref={rootRef}>
      <div className={styles.progress} ref={progressRef} aria-hidden="true" />

      <header className={styles.nav} ref={headerRef}>
        <div className={styles.navWrap}>
          <a className={styles.brand} href="#top" aria-label="PoliciPulse home" onClick={handleAnchor}>
            <img className={styles.brandMark} src="/policipulse-mark.svg" alt="" aria-hidden="true" />
            <span>PoliciPulse</span>
          </a>

          <nav
            id="site-navigation"
            aria-label="Main navigation"
            ref={menuRef}
            className={`${styles.navLinks} ${menuOpen ? styles.navLinksOpen : ""}`}
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(event.relatedTarget as Node | null) &&
                event.relatedTarget !== menuButtonRef.current
              ) {
                setMenuOpen(false);
              }
            }}
          >
            <a href="#platform" onClick={handleAnchor}>Platform</a>
            <a href="#how-it-works" onClick={handleAnchor}>How it works</a>
            <a href="#security" onClick={handleAnchor}>Security</a>
          </nav>

          <div className={styles.navActions}>
            <a className={styles.signIn} href="/login">Log in</a>
            <a className={styles.navCta} href="/signup">Get started</a>
            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="site-navigation"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <section className={styles.hero} id="top">
        <div className={`${styles.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker} data-anim="kicker">
              <span className={styles.kickerIndex}>01</span>
              Policy intelligence for independent agencies
            </p>

            <h1 className={styles.display}>
              <span className={styles.line}>
                <span className={styles.lineInner} data-anim="line">Know what renews</span>
              </span>
              <span className={styles.line}>
                <span className={styles.lineInner} data-anim="line">before it <em>renews.</em></span>
              </span>
            </h1>

            <p className={styles.lede} data-anim="lede">
              PoliciPulse turns scattered insurance spreadsheets into one searchable
              portfolio — every policy, customer, premium and expiry date in a single
              view you can actually read.
            </p>

            <div className={styles.heroActions} data-anim-group="actions">
              <a className={styles.buttonPrimary} href="/signup">
                Create a workspace <ArrowRight size={16} />
              </a>
              <a className={styles.buttonGhost} href="#how-it-works" onClick={handleAnchor}>
                How it works <ArrowDownRight size={16} />
              </a>
            </div>

            <dl className={styles.specStrip} data-anim-group="spec">
              <div>
                <dt>Import</dt>
                <dd>Excel & CSV</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>Your own Supabase project</dd>
              </div>
              <div>
                <dt>Export</dt>
                <dd>JSON backup, any time</dd>
              </div>
            </dl>
          </div>

          <figure className={styles.panel} data-anim="panel">
            <div className={styles.panelBar}>
              <span>Portfolio — Example Agency</span>
              <span className={styles.panelTag}>Fictional data</span>
            </div>

            <div className={styles.panelHead}>
              <div>
                <span className={styles.panelLabel}>Active policies</span>
                <strong className={styles.figure} data-count="1284">1,284</strong>
              </div>
              <div className={styles.figureAside}>
                <span>Renewals in 30 days</span>
                <strong data-count="28">28</strong>
                <small>Across 11 insurers</small>
              </div>
            </div>

            <div className={styles.chart}>
              <svg
                viewBox="0 0 440 150"
                preserveAspectRatio="none"
                className={styles.chartSvg}
                role="img"
                aria-label="Illustrative chart of policy activity rising over six months"
              >
                <g className={styles.chartGrid}>
                  <line x1="0" y1="25" x2="440" y2="25" />
                  <line x1="0" y1="62" x2="440" y2="62" />
                  <line x1="0" y1="99" x2="440" y2="99" />
                  <line x1="0" y1="136" x2="440" y2="136" />
                </g>
                <path
                  className={styles.chartArea}
                  data-chart="area"
                  d="M0 120 C40 116 48 92 88 99 S140 116 176 78 S232 88 268 58 S318 74 352 34 S402 44 440 18 L440 150 L0 150 Z"
                />
                <path
                  className={styles.chartLine}
                  data-chart="line"
                  d="M0 120 C40 116 48 92 88 99 S140 116 176 78 S232 88 268 58 S318 74 352 34 S402 44 440 18"
                />
                <circle className={styles.chartPoint} data-chart="point" cx="440" cy="18" r="4" />
              </svg>
              <div className={styles.chartAxis}>
                <span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span>
              </div>
            </div>

            <ul className={styles.panelList}>
              <li className={styles.panelRow} data-anim="panel-row">
                <span className={styles.rowName}>Aarav Mehta<small>Health · PP-2048</small></span>
                <span className={styles.rowDate}>21 Oct</span>
                <span className={`${styles.badge} ${styles.badgeUrgent}`}>2 days</span>
              </li>
              <li className={styles.panelRow} data-anim="panel-row">
                <span className={styles.rowName}>Simran Kaur<small>Motor · PP-2091</small></span>
                <span className={styles.rowDate}>24 Oct</span>
                <span className={styles.badge}>5 days</span>
              </li>
              <li className={styles.panelRow} data-anim="panel-row">
                <span className={styles.rowName}>Rohan Mehta<small>Life · PP-2114</small></span>
                <span className={styles.rowDate}>02 Nov</span>
                <span className={styles.badge}>14 days</span>
              </li>
            </ul>

            <figcaption className={styles.panelCaption}>
              Renewals are ordered by what needs attention first — never by import order.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.ledger} id="platform">
        <div className={styles.wrap}>
          <div className={styles.sectionHead} data-reveal>
            <p className={styles.kicker}>
              <span className={styles.kickerIndex}>02</span>
              The workspace
            </p>
            <h2 className={styles.sectionTitle}>
              A ledger for your book of business — not another dashboard to babysit.
            </h2>
          </div>

          <div className={styles.ledgerRows}>
            <article className={styles.ledgerRow} data-reveal>
              <p className={styles.rowIndex}>01</p>
              <div className={styles.rowText}>
                <h3>Bring your spreadsheets in</h3>
                <p>
                  Upload the Excel files you already keep. PoliciPulse maps the columns,
                  flags the rows it cannot read and shows you the result before anything
                  is written.
                </p>
              </div>
              <div className={styles.rowVisual}>
                <div className={styles.gridPreview} data-anim-group="grid" aria-hidden="true">
                  <div className={styles.gridHead}>
                    <span>Customer</span><span>Policy</span><span>Expiry</span>
                  </div>
                  <div className={styles.gridRow} data-anim="grid-row">
                    <span>Aarav Mehta</span><span>PP-2048</span><span>21 Oct</span>
                  </div>
                  <div className={styles.gridRow} data-anim="grid-row">
                    <span>Simran Kaur</span><span>PP-2091</span><span>24 Oct</span>
                  </div>
                  <div className={styles.gridRow} data-anim="grid-row">
                    <span>Rohan Mehta</span><span>PP-2114</span><span>02 Nov</span>
                  </div>
                  <div className={styles.gridRow} data-anim="grid-row">
                    <span>Neha Sharma</span><span>PP-2130</span><span>19 Nov</span>
                  </div>
                  <div className={styles.gridRow} data-anim="grid-row">
                    <span>Import ready</span><span className={styles.gridOk}>4 rows</span><span>—</span>
                  </div>
                </div>
              </div>
            </article>

            <article className={styles.ledgerRow} data-reveal>
              <p className={styles.rowIndex}>02</p>
              <div className={styles.rowText}>
                <h3>Renewals, before they sneak up</h3>
                <p>
                  Expiry dates are sorted into the order they matter. One screen tells you
                  what expires this week, what is worth chasing, and who to call first.
                </p>
              </div>
              <div className={styles.rowVisual}>
                <div className={styles.barsPreview} data-anim-group="bars" aria-hidden="true">
                  <div className={`${styles.barsRow} ${styles.barsRowHot}`}>
                    <span>This week</span><span className={styles.barsTrack}><i style={{ width: "88%" }} /></span><span>9</span>
                  </div>
                  <div className={styles.barsRow}>
                    <span>30 days</span><span className={styles.barsTrack}><i style={{ width: "62%" }} /></span><span>28</span>
                  </div>
                  <div className={styles.barsRow}>
                    <span>90 days</span><span className={styles.barsTrack}><i style={{ width: "40%" }} /></span><span>74</span>
                  </div>
                  <div className={styles.barsRow}>
                    <span>12 months</span><span className={styles.barsTrack}><i style={{ width: "18%" }} /></span><span>312</span>
                  </div>
                </div>
              </div>
            </article>

            <article className={styles.ledgerRow} data-reveal>
              <p className={styles.rowIndex}>03</p>
              <div className={styles.rowText}>
                <h3>Answers without the hunt</h3>
                <p>
                  Search by customer, phone number or policy number and get one result,
                  not twelve open tabs. Every answer keeps a trail back to its source file.
                </p>
              </div>
              <div className={styles.rowVisual}>
                <div className={styles.searchPreview} data-anim-group="search" aria-hidden="true">
                  <div className={styles.searchField}>
                    <Search size={13} />
                    <span>98765 43210</span>
                    <kbd>↵</kbd>
                  </div>
                  <div className={styles.searchHit} data-anim="hit">
                    <span className={styles.searchHitMark}>SM</span>
                    <span className={styles.searchHitText}>Simran Kaur<small>Motor · PP-2091</small></span>
                    <span className={styles.searchHitMeta}>21 Oct</span>
                  </div>
                  <div className={styles.searchHit} data-anim="hit">
                    <span className={styles.searchHitMark}>SM</span>
                    <span className={styles.searchHitText}>Simran Malhotra<small>Health · PP-2166</small></span>
                    <span className={styles.searchHitMeta}>08 Dec</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.horizon} data-anim-group="horizon" aria-label="Renewal horizon">
        <div className={`${styles.wrap} ${styles.horizonGrid}`}>
          <div className={styles.horizonSticky}>
            <p className={styles.kicker}>
              <span className={styles.kickerIndex}>03</span>
              Renewal horizon
            </p>
            <h2 className={styles.sectionTitle}>Twelve months of expiry, in one glance.</h2>
            <div className={styles.horizonChart} aria-hidden="true">
              {months.map((month, index) => (
                <div
                  key={month.label}
                  className={`${styles.horizonBar} ${index === 9 ? styles.horizonBarHot : ""}`}
                >
                  <i style={{ "--h": `${month.value * 100}%` } as CSSProperties} />
                  <span>{month.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.horizonCopy}>
            <div className={styles.horizonNote} data-reveal>
              <h3>Quiet months are the dangerous ones.</h3>
              <p>
                A policy that expires in November is decided in September. The horizon
                chart shows the shape of the year, so you can plan renewals before they
                turn into churn.
              </p>
              <dl>
                <div><dt>Peak month</dt><dd>September</dd></div>
                <div><dt>Earliest expiry</dt><dd>21 Oct</dd></div>
              </dl>
            </div>

            <div className={styles.horizonNote} data-reveal>
              <h3>One owner, one number.</h3>
              <p>
                Follow-ups sit on the policy, not in a separate tracker. Mark a customer
                as interested and the renewal action centre keeps the date visible until
                it is closed.
              </p>
              <dl>
                <div><dt>Open follow-ups</dt><dd>18</dd></div>
                <div><dt>Closed this quarter</dt><dd>146</dd></div>
              </dl>
            </div>

            <div className={styles.horizonNote} data-reveal>
              <h3>Every number stays traceable.</h3>
              <p>
                Each imported row remembers its file, sheet and row number, so a figure in
                the dashboard can always be traced back to the spreadsheet it came from.
              </p>
              <dl>
                <div><dt>Source rows</dt><dd>1,284</dd></div>
                <div><dt>Imported files</dt><dd>4</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.workflow} id="how-it-works">
        <div className={styles.wrap}>
          <div className={styles.sectionHead} data-reveal>
            <p className={styles.kicker}>
              <span className={styles.kickerIndex}>04</span>
              How it works
            </p>
            <h2 className={styles.sectionTitle}>Three steps. No new habits to learn.</h2>
          </div>

          <ol className={styles.steps}>
            <li className={styles.step} data-reveal>
              <span className={styles.stepIndex}>01</span>
              <div>
                <h3>Upload the sheets you already use</h3>
                <p>
                  Drop in an Excel or CSV export. Column mapping is suggested, not
                  required — correct it once and reuse it next time.
                </p>
              </div>
              <div className={styles.stepMeta}>
                <span>Formats</span>
                <strong>.xlsx · .csv</strong>
              </div>
            </li>
            <li className={styles.step} data-reveal>
              <span className={styles.stepIndex}>02</span>
              <div>
                <h3>Review the portfolio</h3>
                <p>
                  Duplicates are merged, new rows are added, changed rows are updated in
                  place and rejected rows are listed with the reason.
                </p>
              </div>
              <div className={styles.stepMeta}>
                <span>Import log</span>
                <strong>Every file</strong>
              </div>
            </li>
            <li className={styles.step} data-reveal>
              <span className={styles.stepIndex}>03</span>
              <div>
                <h3>Act at the right time</h3>
                <p>
                  Renewals surface, customers are searchable and follow-ups stay attached
                  to the policy they belong to.
                </p>
              </div>
              <div className={styles.stepMeta}>
                <span>Reminder window</span>
                <strong>90 days out</strong>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className={styles.security} id="security">
        <div className={`${styles.wrap} ${styles.securityInner}`}>
          <span className={styles.securityIcon} aria-hidden="true">
            <ShieldCheck size={20} />
          </span>
          <div>
            <p className={styles.kicker}>
              <span className={styles.kickerIndex}>05</span>
              Data
            </p>
            <h2>Clarity should come with care.</h2>
            <p>
              Your workspace lives in the Supabase project you configure, guarded by your
              own row-level security policies. Review access settings before you upload
              real customer records — this demo ships with fictional data only.
            </p>
          </div>
          <a className={styles.buttonGhost} href="/signup">
            Open a workspace <ArrowRight size={15} />
          </a>
        </div>
      </section>

      <SiteFooter variant="public" className={styles.siteFooter} />
    </main>
  );
}
