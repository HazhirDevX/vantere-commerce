"use client";

import { useSyncExternalStore } from "react";

let parked = false;
let frozen = false;
const subscribers = new Set<() => void>();

const snapshot = () => !document.hidden && !parked && !frozen;
const serverSnapshot = () => true;
const notify = () => subscribers.forEach((listener) => listener());

function hide() {
  parked = true;
  notify();
}

function show() {
  parked = false;
  frozen = false;
  notify();
}

function freeze() {
  frozen = true;
  notify();
}

function resume() {
  frozen = false;
  notify();
}

function subscribe(listener: () => void) {
  if (!subscribers.size) {
    document.addEventListener("visibilitychange", notify);
    document.addEventListener("freeze", freeze);
    document.addEventListener("resume", resume);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", show);
  }
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
    if (subscribers.size) return;
    document.removeEventListener("visibilitychange", notify);
    document.removeEventListener("freeze", freeze);
    document.removeEventListener("resume", resume);
    window.removeEventListener("pagehide", hide);
    window.removeEventListener("pageshow", show);
    parked = false;
    frozen = false;
  };
}

export function usePageActive() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
