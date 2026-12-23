"use client";
import { useSyncExternalStore } from "react";
import { readReaderState } from "../lib/reader-state";

function subscribe(notify: () => void) {
  window.addEventListener("reader-change", notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener("reader-change", notify);
    window.removeEventListener("storage", notify);
  };
}
const serverSnapshot = () => false;
export function useSavedArticle() {
  return useSyncExternalStore(subscribe, () => {
    const slug = window.location.pathname.split("/").pop()!;
    return readReaderState().saved.includes(slug);
  }, serverSnapshot);
}
