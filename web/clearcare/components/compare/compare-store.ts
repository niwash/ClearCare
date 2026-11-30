"use client";

// The saved homes and the homes picked to compare (CCARE-127, CCARE-329), in localStorage so they
// survive a reload, shared by every heart, the header's Saved link and Compare Homes. Another tab's
// change shows up here too. The homes compared are always saved homes: unsaving a home takes it out
// of the comparison as well.
import { useSyncExternalStore } from "react";
import {
  addHome,
  COMPARE_STORAGE_KEY,
  insertHomeAt,
  MAX_COMPARED,
  MAX_SAVED,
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

// A home unsaved a moment ago put back as it was: in its place in the saved homes and, if it was in
// the table and there is still room, in its column (Undo in SavedPanel).
export type Unsaved = { home: ComparedHome; savedIndex: number; comparedIndex: number };

// Where a saved home is, taken before it is unsaved, for Undo to put it back.
export function savedPlace(id: string): Unsaved | null {
  const savedIndex = savedSnapshot().findIndex((home) => home.id === id);
  if (savedIndex === -1) return null;
  return { home: savedSnapshot()[savedIndex], savedIndex, comparedIndex: comparedSnapshot().findIndex((home) => home.id === id) };
}

export function restoreUnsaved({ home, savedIndex, comparedIndex }: Unsaved) {
  write(SAVED_STORAGE_KEY, insertHomeAt(savedSnapshot(), home, savedIndex, MAX_SAVED));
  if (comparedIndex !== -1) write(COMPARE_STORAGE_KEY, insertHomeAt(comparedSnapshot(), home, comparedIndex, MAX_COMPARED));
  changed();
}

// Into the table, if it has room; a home put in the table is saved too, so the two lists agree.
export function addToCompare(home: ComparedHome) {
  write(SAVED_STORAGE_KEY, saveHomeTo(savedSnapshot(), home));
  write(COMPARE_STORAGE_KEY, addHome(comparedSnapshot(), home));
  changed();
}

// Out of the table only: it stays saved. The saved homes are written first: until they have been,
// they are read from the table (a shortlist kept before CCARE-329), and the home would go from both.
export function removeFromCompare(id: string) {
  write(SAVED_STORAGE_KEY, savedSnapshot());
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

// Details looked up for homes saved without them (SavedHomes), merged into both lists by ID.
export function fillDetails(details: ComparedHome[]) {
  const byId = new Map(details.map((home) => [home.id, home]));
  const fill = (home: ComparedHome) => {
    const found = byId.get(home.id);
    return found ? { ...home, place: found.place, price: found.price, residents: found.residents } : home;
  };
  write(SAVED_STORAGE_KEY, savedSnapshot().map(fill));
  write(COMPARE_STORAGE_KEY, comparedSnapshot().map(fill));
  changed();
}

// Every saved home off, and so the table empties too.
// Both lists emptied, and what they held, for Undo on Compare Homes to put back (restoreCleared).
export type Cleared = { saved: ComparedHome[]; compared: ComparedHome[] };

export function clearSaved(): Cleared {
  const cleared = { saved: savedSnapshot(), compared: comparedSnapshot() };
  write(SAVED_STORAGE_KEY, []);
  write(COMPARE_STORAGE_KEY, []);
  changed();
  return cleared;
}

export function restoreCleared({ saved, compared }: Cleared) {
  write(SAVED_STORAGE_KEY, saved);
  write(COMPARE_STORAGE_KEY, compared);
  changed();
}

// The home on its way into the comparison table, by name, while the page redraws with it
// (CompareSync sets it; adding-overlay.tsx shows it), or "" when none is.
const addingListeners = new Set<() => void>();
let addingHome = "";

export function setAddingHome(name: string) {
  if (name === addingHome) return;
  addingHome = name;
  addingListeners.forEach((listener) => listener());
}

function subscribeToAdding(listener: () => void) {
  addingListeners.add(listener);
  return () => {
    addingListeners.delete(listener);
  };
}

export function useAddingHome() {
  return useSyncExternalStore(subscribeToAdding, () => addingHome, () => "");
}

// The saved homes' panel (SavedPanel), one on every page, in the header: any button for it opens it
// through openSavedPanel.
const openPanelListeners = new Set<() => void>();

export function openSavedPanel() {
  openPanelListeners.forEach((listener) => listener());
}

export function onOpenSavedPanel(listener: () => void) {
  openPanelListeners.add(listener);
  return () => {
    openPanelListeners.delete(listener);
  };
}

// The home just saved with a heart, for the note that pops up to say so (SavedToast), with when, so
// saving the same home twice in a row shows it again.
type JustSaved = { name: string; at: number };
const savedNoteListeners = new Set<() => void>();
let justSaved: JustSaved | null = null;

export function showSavedNote(name: string) {
  justSaved = { name, at: Date.now() };
  savedNoteListeners.forEach((listener) => listener());
}

export function hideSavedNote() {
  justSaved = null;
  savedNoteListeners.forEach((listener) => listener());
}

function subscribeToSavedNote(listener: () => void) {
  savedNoteListeners.add(listener);
  return () => {
    savedNoteListeners.delete(listener);
  };
}

export function useSavedNote() {
  return useSyncExternalStore(subscribeToSavedNote, () => justSaved, () => null);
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
