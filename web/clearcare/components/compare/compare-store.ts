"use client";

// The saved homes and the homes picked to compare (CCARE-127, CCARE-329), in localStorage so they
// survive a reload, shared by every heart, the header's Saved link and Compare Homes. Another tab's
// change shows up here too. The homes compared are always saved homes: unsaving a home takes it out
// of the comparison as well.
import { useSyncExternalStore } from "react";
import {
  addHome,
  COMPARE_STORAGE_KEY,
  parseCompared,
  removeHome,
  SAVED_STORAGE_KEY,
  savedFromStorage,
  saveHomeTo,
  type ComparedHome,
} from "@/lib/compare";

const listeners = new Set<() => void>();
// Used when storage is blocked, so the lists still work until the page reloads.
const memory = new Map<string, string>();

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, homes: ComparedHome[]) {
  const raw = JSON.stringify(homes);
  memory.set(key, raw);
  try {
    localStorage.setItem(key, raw);
  } catch {
    // Storage is blocked or full: the list lives in memory until the page reloads.
  }
}

function changed() {
  listeners.forEach((listener) => listener());
}

// The last list read, kept while the stored text is the same: useSyncExternalStore needs the same
// object back each time nothing has changed.
let comparedCache: { raw: string | null; homes: ComparedHome[] } | undefined;
let savedCache: { savedRaw: string | null; comparedRaw: string | null; homes: ComparedHome[] } | undefined;

function comparedSnapshot() {
  const raw = read(COMPARE_STORAGE_KEY);
  if (comparedCache?.raw !== raw) comparedCache = { raw, homes: parseCompared(raw) };
  return comparedCache.homes;
}

function savedSnapshot() {
  const savedRaw = read(SAVED_STORAGE_KEY);
  const comparedRaw = read(COMPARE_STORAGE_KEY);
  if (savedCache?.savedRaw !== savedRaw || savedCache.comparedRaw !== comparedRaw) {
    savedCache = { savedRaw, comparedRaw, homes: savedFromStorage(savedRaw, comparedRaw) };
  }
  return savedCache.homes;
}

function subscribe(listener: () => void) {
  // "storage" fires when another tab changes a list; key is null when storage is cleared.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === COMPARE_STORAGE_KEY || event.key === SAVED_STORAGE_KEY) listener();
  };
  listeners.add(listener);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", onStorage);
  };
}

// The saved homes, newest first, or null until hydration, as the server can't know them.
export function useSavedHomes() {
  return useSyncExternalStore(subscribe, savedSnapshot, () => null);
}

// The homes in the comparison table, in column order, or null until hydration.
export function useComparedHomes() {
  return useSyncExternalStore(subscribe, comparedSnapshot, () => null);
}

export function saveHome(home: ComparedHome) {
  write(SAVED_STORAGE_KEY, saveHomeTo(savedSnapshot(), home));
  changed();
}

export function unsaveHome(id: string) {
  write(SAVED_STORAGE_KEY, removeHome(savedSnapshot(), id));
  write(COMPARE_STORAGE_KEY, removeHome(comparedSnapshot(), id));
  changed();
}

// Into the table, if it has room; a home put in the table is saved too, so the two lists agree.
export function addToCompare(home: ComparedHome) {
  write(SAVED_STORAGE_KEY, saveHomeTo(savedSnapshot(), home));
  write(COMPARE_STORAGE_KEY, addHome(comparedSnapshot(), home));
  changed();
}

// Out of the table only: it stays saved.
export function removeFromCompare(id: string) {
  write(COMPARE_STORAGE_KEY, removeHome(comparedSnapshot(), id));
  changed();
}

// The table's homes from a shared address, or with names the page has just loaded. Each is saved.
export function replaceCompared(homes: ComparedHome[]) {
  const compared = parseCompared(JSON.stringify(homes));
  const names = new Map(compared.map((home) => [home.id, home.name]));
  let saved = savedSnapshot().map((home) => ({ ...home, name: names.get(home.id) ?? home.name }));
  for (const home of [...compared].reverse()) saved = saveHomeTo(saved, home);
  write(SAVED_STORAGE_KEY, saved);
  write(COMPARE_STORAGE_KEY, compared);
  changed();
}

// Every saved home off, and so the table empties too.
export function clearSaved() {
  write(SAVED_STORAGE_KEY, []);
  write(COMPARE_STORAGE_KEY, []);
  changed();
}

// What the last change to the lists was, for the one status message on the page (CompareStatus).
// Kept here, not in the button that made the change: a Remove button can go with its home in the
// same update, and a message inside it would go too.
const announcementListeners = new Set<() => void>();
let announcement = "";

export function announce(message: string) {
  announcement = message;
  announcementListeners.forEach((listener) => listener());
}

function subscribeToAnnouncements(listener: () => void) {
  announcementListeners.add(listener);
  return () => {
    announcementListeners.delete(listener);
  };
}

export function useAnnouncement() {
  return useSyncExternalStore(subscribeToAnnouncements, () => announcement, () => "");
}
