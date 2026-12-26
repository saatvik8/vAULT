# vAult

One place to keep up with AI: news, tools and papers, plus a personal library.

## Run it

Requires Node 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000 with hot reload
npm run build && npm start   # production
npm test           # data-layer tests
npm run typecheck
npm run signals    # re-measure the popularity numbers on the Tools page
```

Environment variables (all optional; put them in `.env.local`):

| Variable | Purpose |
|---|---|
| `VAULT_SESSION_SECRET` | Secret used to sign login sessions. If unset, one is generated and kept in the database, or in the data folder without one. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Redis database for accounts. Vercel fills these in when you connect one (see Hosting on Vercel). |
| `VAULT_DATA_DIR` | Where accounts and saved libraries are stored without a database. Default `./data`. |
| `GITHUB_TOKEN` | Raises GitHub's limits for tools that join by themselves and for `npm run signals`. A token with no permissions is enough. |
| `VAULT_CONTACT` | Email or URL added to the User-Agent sent to sources. arXiv and others ask for this. |
| `VAULT_OFFLINE=1` | Skip all network requests and show labelled sample data. |
| `VAULT_UPSTREAM_REWRITE` | Test only. Routes source requests to a local mock (see `test/mock-upstream.ts`). |

## What's in it

| Route | Purpose |
|---|---|
| `/` | Today: top stories, new tools, trending papers. Guests see the headline; signed-in readers see a big clock and a greeting |
| `/news` | Topic filter, newest / most discussed, your own sources |
| `/tools` | Search by task, tool of the day, directory with price filter and sorting, new launches by day |
| `/tools/[slug]` | One page per listed tool: what it's for, price type, platforms, news, alternatives |
| `/tools/compare?t=a,b,c` | Up to three tools side by side |
| `/papers` | Trending / alphaXiv / Latest |
| `/vault` | Saved items, collections, notes |
| `/about` | What vAult is, and the maker's GitHub card. The arrow beside My Vault leads here |
| `/login` | Log in, sign up, or continue as a guest |
| `/settings` | Account settings: username and the homepage clock |
| `/api/news`, `/api/tools`, `/api/papers`, `/api/search`, `/api/status` | Feed API |
| `/api/github` | Profile and contribution calendar for the About page |
| `/api/logo?host=…` or `?ph=…` | Logo of a launch or a tool that joined by itself; only for tools on the current list |
| `/api/sources/find`, `/api/sources/stories` | Find a site's feed; read a reader's own sources |
| `/api/auth/register`, `/login`, `/logout`, `/me`; `/api/vault` | Accounts and the signed-in user's library. `PATCH /api/auth/me` changes the username or the clock |

Keyboard: `K` or `/` search (also Ctrl/Cmd+K), `1`–`6` sections, `R` refresh, `T` theme, `Esc` close.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4. Fonts are Geist Sans, Geist Mono and Geist Pixel from the `geist` package, self-hosted through `next/font`, so nothing is loaded from a font CDN. Three of the clocks use Jersey 10, Press Start 2P and Pixelify Sans, kept in `src/client/fonts` with their licence (SIL Open Font License).

```
src/
  app/                 routes: layout, pages, not-found, api/*/route.ts, globals.css (design tokens)
  api/handlers.ts      feed API logic as (Request) => Response; route files re-export these
  api/auth.ts          account and library endpoints, same shape
  api/logo.ts          logos for launches
  client/
    components/        AppShell (shortcuts, search, theme), Shell (header, footer), SourceStrip, cards, tools, ui, art (pixel art), clocks
    auth.tsx           signed-in state (AuthProvider, useAuth)
    views/             Today, DayHero (signed-in homepage), News, Tools, Papers, Vault, About, Settings, Login (client components)
    vault/             repository interface, browser and account implementations, React store
    api.ts             useFeed hook: loading / error / refresh contract for every feed
    router.tsx         small helpers over next/navigation
  lib/                 data layer (below)
test/                  tests, fixtures and a mock of the upstream sources
```

Pages are client-rendered views inside a server layout; feeds are fetched from the API routes. Filter and tab state lives in the query string, so every view is linkable.

## Data layer

```
src/lib/
  account.ts          username rules and the list of homepage clocks, shared by server and browser
  feeds.ts            getNews / getTools / getPapers / getStatus (cached). The only thing the API imports.
  cache.ts            in-memory TTL cache, stale-while-revalidate, request de-duplication
  http.ts             fetch with timeout and User-Agent
  query.ts            pure filter / sort / search, shared by server and browser
  tool-tasks.ts       the tasks tools are sorted by, and the words people use for them
  classify.ts         keyword rules for topics, AI relevance and tool categories
  xml.ts              small RSS / Atom reader
  sources/
    news.ts           RSS sources list + Hacker News
    papers.ts         Hugging Face daily papers + alphaXiv + arXiv API, Summarizer interface
    tools.ts          curated list + launches from Show HN and Product Hunt + tools that join by themselves
    tools-seed.ts     the curated tools (edit this file to add or correct tools)
    tools-logos.json  which curated tools have a logo in public/logos
    tools-signals.json  measured GitHub stars and Hacker News points (npm run signals)
    github.ts         the About page's GitHub card; github-snapshot.json is shown when GitHub can't be reached
    sample.ts         labelled placeholder items for when sources are unreachable
```

Every feed returns `{ items, meta: { fetchedAt, mode, sources[] } }`. `mode` is `live`, `partial` or `sample`, and `sources` reports each source's result, which drives the status badge and the notices in the UI.

Cache lifetimes: news 10 minutes, tools and papers 30 minutes, partial results 5 minutes, sample fallback 1 minute. An expired result is shown while it is refreshed in the background, unless it is over 30 minutes past its time or only placeholders. A source that fails keeps showing its last stories for up to a day. The API also lets the hosting CDN keep good answers for up to 2 minutes.

Background refreshes go through Next's `after()`. Serverless hosts pause the process once a response is sent, which otherwise freezes the refresh until every request in it has timed out.

### Custom sources

Readers can add up to 20 feeds from the News page. They paste a site or feed address; `src/lib/sources/custom.ts` uses the feed itself, one the page advertises, or a common path such as `/feed`. Each source has an "AI only" switch. Its stories (last 90 days) are merged into News, Today and search for that reader only. The list is stored with their library: in the browser for guests, in the account when signed in.

These addresses are untrusted, so they are fetched through `src/lib/public-fetch.ts`, which refuses private and local network addresses (checked on every redirect) and limits time and size. The two endpoints are also rate limited.

### Sources

| Area | Source | Key needed |
|---|---|---|
| News: labs | RSS: OpenAI, Google DeepMind, Google AI, Google Research, Hugging Face, Microsoft AI, NVIDIA, AWS Machine Learning, Apple Machine Learning, Berkeley AI Research | No |
| News: publications | RSS: MIT Technology Review, The Verge, TechCrunch, Ars Technica, VentureBeat, Wired, IEEE Spectrum, The Decoder, AI News, MarkTechPost | No |
| News: newsletters | RSS: Import AI, Latent Space, Interconnects, The Gradient, Simon Willison | No |
| News, Tools | Hacker News via `hn.algolia.com/api/v1` | No |
| Tools | Product Hunt's public feed | No |
| Tools | GitHub search: new repositories tagged ai, llm or ai-agents | No (`GITHUB_TOKEN` helps) |
| Papers | `huggingface.co/api/daily_papers` | No |
| Papers | `www.alphaxiv.org`: the papers trending there, from the list its homepage publishes for search engines | No |
| Papers | `export.arxiv.org/api/query` (cs.AI, cs.LG, cs.CL, cs.CV) | No |
| About | GitHub: the profile and contribution calendar of `saatvik8` | No |

VentureBeat's own site refuses servers, so its FeedBurner feed is used. AI News refuses them too and is read through Google News' feed.

### Tools directory

The directory holds 513 chosen tools, plus the ones that join by themselves.

Each tool in `tools-seed.ts` has a description, what it's good for, the tasks it does, its price type and platforms. The Popular order uses each tool's standing by GitHub stars and by Hacker News points over the past year, whichever is better; tools with neither follow in list order. `npm run signals` updates those numbers and prints sites that don't answer and headlines hinting at a shutdown or a new name. Price types are a guide, not checked automatically. When the list grew in December 2026, 262 of the added tools were checked against the open dataset of [ToolDirectory.ai](https://tooldirectory.ai) (CC BY 4.0), which the About page credits; the others were checked on GitHub and Hacker News where possible.

**New tools join without anyone adding them.** Every six hours vAult looks for Show HN launches from the past year with at least 100 points, and for AI repositories on GitHub under six months old with at least 5,000 stars. Up to 60 from each join the directory, marked New and "Not reviewed yet". Sort by Newest to see them. The limits are the `JOIN_` constants in `tools.ts`. To review one, give it a row in `tools-seed.ts`; the automatic entry then goes. Today's launches are listed apart, and with a database connected they are remembered for 30 days.

**Logos.** The chosen tools use logos kept in `public/logos`. To add one, save it as `public/logos/<slug>.webp` (square, 96 × 96 pixels) and add the slug to `tools-logos.json`; a tool without one shows its first letter. The slug is the tool's name in lower case with hyphens, as in its page address. Launches get theirs from Product Hunt or their own site through `/api/logo`. Logos belong to their owners.

## Design

Square-cornered and grid-ruled. Dark is snowy dusk with an orange accent; light is a sunrise meadow with a blue accent. Tokens (colours, fonts) live at the top of `src/app/globals.css`. Display type is Geist Pixel (class `display`); reading text is Geist Sans; metadata is Geist Mono (class `label`). The sun or moon in the header switches theme, as does `T`. The login logo is `public/vault-stamp.webp`.

### The signed-in homepage

Signed-in readers get `src/client/views/DayHero.tsx`: a big clock over the scenery, "Good morning" (or afternoon, or evening) with their username, and the strip of live sources that guests see too. There are six clocks (`src/client/components/clocks.tsx`): Pixel, Alarm clock, Flip board, Station board, Arcade and Behind the summit. They are changed only in account settings, and the choice is kept with the account. People start with the first clock in the `CLOCKS` list in `src/lib/account.ts`; to stop offering one, delete it from that list.

### Pixel art

Every scene is an original, looping pixel drawing in `public/art`, with a `-still` version for people who prefer reduced motion. `src/client/components/art.tsx` places them.

| Where | Dark | Light |
|---|---|---|
| Today hero | Mountain town at dusk | Oak at sunrise |
| News, Papers, My Vault banners | Night | Morning |
| Tools banner | An engineer and his cats building a sci-fi suit in an open workshop, in a forest with fireflies | The same workshop by day |
| Today, under the news | Back lane on a calm night with fireflies | Back lane in the sun |
| About | Coding by a pond beside a log cabin, with fireflies and an owl | The same clearing by day, with songbirds and squirrels |
| Login | Cat asleep on a veranda | Same |

The Python scripts in `scripts/pixel-art` draw them (needed only to change the art, not to run the site): `pip install numpy pillow`, then `python scripts/pixel-art/build.py`, or add a name such as `news-dark` to redraw one. The Tools suit has three designs in `suits.py`: `explorer` (in use), `guard` and `mech`; to switch, change the default in `tools()` in `workshop.py` and redraw `tools-dark` and `tools-light`. `hero-dark-front` and `hero-light-front` are cut-outs of the two homepage pictures, so that one of the clocks can stand behind the mountain or the leaves; redraw them whenever those pictures change.

## Accounts and My Vault storage

Signing up asks for a username (up to 30 characters, any script, need not be unique), an email and a password. People log in with the email. Accounts made before usernames show the part of the email before the @ until one is set in account settings.

Guests need no account: their library is kept in the browser (`LocalStorageVaultRepository`). Signing up or logging in switches to `ApiVaultRepository`, which keeps the library in the account so it follows the user between devices. On first login from a browser that has a guest library, that library is copied into the account if the account is still empty.

- Passwords are hashed with scrypt and a per-user salt. Sessions are HMAC-signed tokens in an `HttpOnly`, `SameSite=Lax` cookie (also `Secure` over HTTPS), valid for 30 days.
- Login and sign-up are rate limited, across all servers when a database is connected; state-changing requests from other origins are refused; library uploads are validated field by field.
- Storage sits behind `AccountStore` in `src/lib/auth/store.ts`: a Redis database when one is connected, otherwise JSON files under `./data` (local use, or one long-running server).
- Not included: password reset, email verification, account deletion, OAuth providers.

## Hosting on Vercel

News, tools and papers need no setup. Accounts need a database, because Vercel doesn't keep files; until one is connected, sign-up explains this and guests can still save in their browser.

1. In the Vercel project, open Storage, create an Upstash for Redis database on the free plan, and connect it to the project.
2. Redeploy, so the new settings take effect.

Nothing else is needed: vAult finds the address and token Vercel adds, and creates its login secret there on first use.

## Testing against mock sources

```bash
npx tsx test/mock-upstream.ts &
VAULT_UPSTREAM_REWRITE=http://127.0.0.1:4999 npm run dev
# MOCK_FAIL=hn.algolia.com,export.arxiv.org makes those hosts fail, to see the partial state
```
