import { writable } from 'svelte/store';
import type { Story } from "./types";

export const stories = writable<Story[] | undefined>(undefined);
export const currentPageStore = writable<"overview" | "storyView">("overview");
export const storyViewPageStoryIndex = writable<number | undefined>(undefined);