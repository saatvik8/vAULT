// Shared domain types. Used by the server data layer, the API and the client.

import type { TaskId } from './tool-tasks';

export const TOPICS = ['models', 'research', 'products', 'policy', 'funding'] as const;
export type Topic = (typeof TOPICS)[number];

export const TOOL_CATEGORIES = [
  'assistants',
  'writing',
  'coding',
  'design',
  'image',
  'video',
  'audio',
  'productivity',
  'research',
  'agents',
  'marketing',
  'business',
  'learning',
  'career',
  'developer',
] as const;
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export type Platform = 'Web' | 'Mac' | 'Windows' | 'Linux' | 'iOS' | 'Android' | 'Browser extension' | 'API' | 'Terminal' | 'Editor plugin' | 'Self-hosted';

export type Pricing = 'free' | 'freemium' | 'paid' | 'unknown';

export interface NewsItem {
  id: string;
  title: string;
  /** Link to the original. Empty for sample items. */
  url: string;
  source: string;
  sourceId: string;
  publishedAt: string;
  summary: string;
  topics: Topic[];
  /** Hacker News signal, when the story was discussed there. */
  points?: number;
  comments?: number;
  discussionUrl?: string;
  sample?: boolean;
}

export interface Tool {
  id: string;
  name: string;
  tagline: string;
  category: ToolCategory;
  pricing: Pricing;
  url: string;
  /** curated = hand-maintained list of established tools; launch = found automatically. */
  origin: 'curated' | 'launch';
  /** Curated tools only: address of the tool's page, and what it is for. */
  slug?: string;
  goodFor?: string;
  tasks?: TaskId[];
  platforms?: Platform[];
  /** Previous name. */
  was?: string;
  repo?: string;
  /** Address of its official logo. Without one, the tile shows an initial. */
  logo?: string;
  /** A launch that did well enough to be listed in the directory. Nobody has reviewed it. */
  joined?: boolean;
  /** Measured signals: GitHub stars, and points on Hacker News stories naming it in the past year. */
  stars?: number;
  hnPoints?: number;
  /** Where a launch was found. */
  via?: 'Show HN' | 'Product Hunt' | 'GitHub';
  addedAt?: string;
  points?: number;
  comments?: number;
  discussionUrl?: string;
  sample?: boolean;
}

export interface Paper {
  /** arXiv identifier without version, e.g. 2511.01234. A paper found only on alphaXiv has that site's own. */
  id: string;
  title: string;
  authors: string[];
  summary: string;
  /** provided = summary supplied by the source; excerpt = first sentences of the abstract. */
  summaryKind: 'provided' | 'excerpt';
  abstract: string;
  publishedAt: string;
  absUrl: string;
  pdfUrl: string;
  categories: string[];
  upvotes?: number;
  comments?: number;
  /** Time-decayed community score used for the Trending view. */
  score?: number;
  /** The paper's page on alphaXiv, where it can be discussed and questioned. */
  alphaUrl?: string;
  /** Its place on alphaXiv's list of trending papers, with that site's own counts. */
  alpha?: { rank: number; likes: number; views: number };
  sample?: boolean;
}

export interface GitHubProfile {
  login: string;
  name: string;
  bio: string;
  avatar: string;
  url: string;
  location: string;
  followers: number;
  following: number;
  repos: number;
  /** When the account was opened. */
  since: string;
}

export interface Commit {
  sha: string;
  message: string;
  repo: string;
  url: string;
  date: string;
}

/** One square of the contribution calendar; level runs from 0 (none) to 4 (most). */
export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface GitHubCard {
  profile: GitHubProfile;
  commits: Commit[];
  /** The past year, oldest day first, starting on a Sunday. */
  days: ContributionDay[];
  fetchedAt: string;
}

export interface SourceStatus {
  id: string;
  name: string;
  ok: boolean;
  count: number;
  error?: string;
  /** Set when the source failed and its earlier stories, from this time, are shown instead. */
  savedAt?: string;
}

/** A feed the reader added themselves. */
export interface CustomSource {
  id: string;
  name: string;
  /** Address of the RSS or Atom feed itself. */
  url: string;
  /** true = show only stories that mention AI. */
  aiOnly: boolean;
  addedAt: string;
}

export const MAX_SOURCES = 20;
/** Prefix of `sourceId` on stories from a custom source. */
export const CUSTOM_PREFIX = 'custom-';

export type FeedMode = 'live' | 'partial' | 'sample';

export interface FeedMeta {
  fetchedAt: string;
  mode: FeedMode;
  sources: SourceStatus[];
}

export interface Feed<T> {
  items: T[];
  meta: FeedMeta;
}

export interface SearchResults {
  query: string;
  news: NewsItem[];
  tools: Tool[];
  papers: Paper[];
}

export interface StatusReport {
  mode: FeedMode;
  checkedAt: string;
  ok: number;
  total: number;
  sources: (SourceStatus & { area: 'news' | 'tools' | 'papers' })[];
}
