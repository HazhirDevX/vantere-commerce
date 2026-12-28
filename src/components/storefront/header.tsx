"use client";
import { useEffect, useRef, useState } from "react";
import { BrandWordmark } from "@/components/brand";
import type {
  StoreNavigation,
  CollectionLink,
} from "@/config/storefront-navigation";
import type { NavItem } from "@/components/navigation";
import { useEnvironment } from "./use-environment";

function LinkItem({ item }: { item: NavItem }) {
  return (
    <a tabIndex={0} href={item.href}>
      {item.name}
    </a>
  );
}
function EditorialPanel({ entries }: { entries: CollectionLink[] }) {
  const [index, select] = useState(0);
  const current = entries[index];
  return (
    <div className="sf-index">
      <div>
        <p className="sf-label">The collections</p>
        {entries.map((item, i) => (
          <a
            tabIndex={0}
            key={item.href}
            href={item.href}
            data-selected={index === i}
            onPointerEnter={() => select(i)}
            onFocus={() => select(i)}
          >
            <span className="sf-label">{String(i + 1).padStart(2, "0")}</span>
            {item.name}
          </a>
        ))}
      </div>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element -- Library supplies a budgeted preview. */}
        <img key={current.image} src={current.image} alt={current.alt} />
        <figcaption>
          {current.phrase}
          <span>{current.scents}</span>
        </figcaption>
      </figure>
    </div>
  );
}
export function StorefrontHeader({ nav }: { nav: StoreNavigation }) {
  const root = useRef<HTMLElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDialogElement>(null),
    opener = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false),
    [modal, setModal] = useState(false);
  useEnvironment(root);
  useEffect(() => {
    const dialog = menu.current!,
      button = opener.current!;
    const resize = new ResizeObserver(() => {
      if (button.offsetWidth) setExpanded(false);
      else if (dialog.open) dialog.close();
    });
    resize.observe(button);
    return () => resize.disconnect();
  }, []);
  useEffect(() => {
    if (!expanded) return;
    function outside(e: Event) {
      if (!root.current?.querySelector(".sf-group")?.contains(e.target as Node))
        setExpanded(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setExpanded(false);
        trigger.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [expanded]);
  const tools = Object.values(nav.tools ?? {}).map((item) => (
    <LinkItem key={item.href} item={item} />
  ));
  return (
    <header
      className="sf-header"
      ref={root}
      data-theme="dark"
      data-finish="solid"
      data-panel={expanded}
    >
      <nav className="sf-bar" aria-label="Primary">
        <div className="sf-desktop">
          <LinkItem item={nav.fragrances} />
          <div className="sf-group">
            <a tabIndex={0} className="sf-basic" href={nav.collections.href}>
              {nav.collections.name}
            </a>
            <button
              type="button"
              className="sf-enhanced"
              ref={trigger}
              aria-controls="collection-panel"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {nav.collections.name}
              <span className="sf-chevron" />
            </button>
            <div
              className="sf-panel"
              id="collection-panel"
              hidden={!expanded}
              onClick={(e) => {
                if ((e.target as Element).closest("a")) setExpanded(false);
              }}
            >
              {expanded && <EditorialPanel entries={nav.entries} />}
            </div>
          </div>
          <LinkItem item={nav.discover} />
        </div>
        <div className="sf-mobile">
          <a tabIndex={0} className="sf-basic" href="#explore">
            Menu
          </a>
          <button
            type="button"
            className="sf-enhanced"
            aria-controls="store-menu"
            aria-expanded={modal}
            aria-haspopup="dialog"
            ref={opener}
            onClick={() => {
              opener.current?.focus({ preventScroll: true });
              menu.current?.showModal();
              setModal(true);
            }}
          >
            <span className="sf-lines" />
            Menu
          </button>
        </div>
        <a
          tabIndex={0}
          className="sf-mark"
          aria-label="VANTÈRE home"
          href="#top"
        >
          <BrandWordmark tone="text" decorative />
        </a>
        <div className="sf-desktop">
          <LinkItem item={nav.maison} />
          {tools}
        </div>
      </nav>
      <dialog
        ref={menu}
        id="store-menu"
        data-theme="dark"
        aria-label="Menu"
        onClose={() => {
          if (!menu.current?.open) {
            setModal(false);
            if (document.activeElement === document.body)
              opener.current?.focus({ preventScroll: true });
          }
        }}
      >
        <div className="sf-bar">
          <button type="button" onClick={() => menu.current?.close()}>
            <span className="sf-lines" />
            Close
          </button>
          <span className="sf-mark">
            <BrandWordmark tone="text" />
          </span>
        </div>
        <nav
          aria-label="Mobile"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) menu.current?.close();
          }}
        >
          <LinkItem item={nav.fragrances} />
          <details open>
            <summary tabIndex={0}>{nav.collections.name}</summary>
            {nav.entries.map((item, i) => (
              <a tabIndex={0} key={item.href} href={item.href}>
                <span className="sf-label">0{i + 1}</span>
                {item.name}
              </a>
            ))}
          </details>
          <LinkItem item={nav.discover} />
          <LinkItem item={nav.maison} />
          {tools}
        </nav>
      </dialog>
    </header>
  );
}
