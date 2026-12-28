"use client";
import { useEffect, useRef, useId, useState, type ReactNode } from "react";
import { Button, IconButton } from "./index";
type OverlayProps = {
  trigger: string;
  onOpen?: () => void;
  title: string;
  children: ReactNode;
  drawer?: boolean;
  confirm?: () => void;
  icon?: ReactNode;
};
export function Dialog({
  trigger,
  onOpen,
  title,
  children,
  drawer,
  confirm,
  icon,
}: OverlayProps) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  function close() {
    ref.current?.close();
  }
  return (
    <>
      <Button
        aria-label={trigger}
        aria-haspopup="dialog"
        variant={icon ? "text" : "outline"}
        onClick={(e) => {
          e.currentTarget.focus();
          ref.current?.showModal();
          onOpen?.();
        }}
      >
        {icon ?? trigger}
      </Button>
      <dialog
        ref={ref}
        aria-labelledby={id}
        className={drawer ? "panel drawer" : "panel"}
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target instanceof Element && e.target.closest("a[href]"))
          )
            close();
        }}
      >
        <div className="panel-content">
          <div className="row">
            <h2 id={id} className="type-h4">
              {title}
            </h2>
            <IconButton label="Close" onClick={close}>
              ×
            </IconButton>
          </div>
          {children}
          {confirm && (
            <div className="row">
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  confirm();
                  close();
                }}
              >
                Confirm
              </Button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
export const Drawer = (props: Omit<OverlayProps, "drawer">) => (
  <Dialog {...props} drawer />
);
export const ConfirmDialog = (
  props: OverlayProps & { confirm: () => void },
) => <Dialog {...props} />;
export const Accordion = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <details>
    <summary>{title}</summary>
    {children}
  </details>
);
export function Dropdown({
  label,
  items,
  onSelect,
}: {
  label: string;
  items: string[];
  onSelect: (item: string) => void;
}) {
  const key = useId(),
    trigger = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDivElement>(null);
  return (
    <span className="drop">
      <Button
        ref={trigger}
        variant="secondary"
        popoverTarget={key}
        aria-haspopup="menu"
      >
        {label} ▾
      </Button>
      <div
        id={key}
        ref={menu}
        popover="auto"
        role="menu"
        aria-label={label}
        className="menu"
        onToggle={(e) => {
          if (e.newState === "open") {
            const r = trigger.current!.getBoundingClientRect(),
              box = e.currentTarget;
            box.style.left =
              Math.max(4, Math.min(r.left, innerWidth - box.offsetWidth - 4)) +
              "px";
            box.style.top =
              Math.max(
                4,
                Math.min(r.bottom, innerHeight - box.offsetHeight - 4),
              ) + "px";
            box.querySelector("button")?.focus();
          }
        }}
        onKeyDown={(e) => {
          const buttons = Array.from(
            e.currentTarget.querySelectorAll("button"),
          );
          const index = buttons.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          if (e.key === "Tab") {
            menu.current?.hidePopover();
            trigger.current?.focus();
            return;
          }
          const next: Record<string, number> = {
            ArrowDown: index + 1,
            ArrowUp: index - 1,
            Home: 0,
            End: buttons.length - 1,
          };
          if (Object.hasOwn(next, e.key)) {
            e.preventDefault();
            buttons[(next[e.key] + buttons.length) % buttons.length]?.focus();
          }
        }}
      >
        {items.map((item) => (
          <button
            key={item}
            type="button"
            role="menuitem"
            onClick={() => {
              onSelect(item);
              menu.current?.hidePopover();
              trigger.current?.focus();
            }}
          >
            {item}
          </button>
        ))}
      </div>
    </span>
  );
}
export function Tooltip({ label, tip }: { label: string; tip: string }) {
  const id = useId(),
    [hidden, setHidden] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (
        event.key === "Escape" &&
        root.current?.matches(":hover,:focus-within")
      )
        setHidden(true);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, []);
  return (
    <span
      ref={root}
      className="tip"
      onMouseEnter={() => setHidden(false)}
      onFocus={() => setHidden(false)}
    >
      <Button
        variant="text"
        aria-describedby={id}
        onClick={() => setHidden(false)}
      >
        {label}
      </Button>
      <span role="tooltip" id={id} hidden={hidden}>
        {tip}
      </span>
    </span>
  );
}
