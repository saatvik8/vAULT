// The hand-kept directory: established tools, in editorial order within each category.
// Pricing types and platforms are a guide and can drift; review this file now and then.
// To add a tool, append a row. To retire one, delete its row.
//
// Popularity signals (GitHub stars, Hacker News points) are not here: they are measured,
// and live in tools-signals.json (see scripts/update-signals.mts).

import type { Platform, Pricing, Tool, ToolCategory } from '../types';
import type { TaskId } from '../tool-tasks';
import signals from './tools-signals.json';

export const SEED_REVIEWED = '2026-12';

interface Extra {
  /** Main GitHub repository. Not a promise that the tool is open source. */
  repo?: string;
  /** Previous name, so people searching for it still arrive. */
  was?: string;
  /** Words to look for in Hacker News titles; null when the name is an everyday word. */
  hn?: string | null;
}

type Row = [name: string, pricing: Pricing, url: string, tagline: string, goodFor: string, tasks: TaskId[], platforms: string, extra?: Extra];

const P: Record<string, Platform> = {
  w: 'Web', m: 'Mac', x: 'Windows', l: 'Linux', i: 'iOS', a: 'Android', b: 'Browser extension', p: 'API', c: 'Terminal', e: 'Editor plugin', s: 'Self-hosted',
};

const ROWS: Record<ToolCategory, Row[]> = {
  assistants: [
    ['ChatGPT', 'freemium', 'https://chatgpt.com', 'General-purpose AI assistant from OpenAI.', 'One app for questions, writing, images, files and voice.', ['chat', 'write-text', 'make-image', 'summarise-pdf', 'data', 'search-web'], 'wmxia'],
    ['Claude', 'freemium', 'https://claude.ai', 'AI assistant from Anthropic for writing, analysis and code.', 'Long documents, careful writing and working through code.', ['chat', 'write-text', 'summarise-pdf', 'data', 'build-app'], 'wmxiab'],
    ['Gemini', 'freemium', 'https://gemini.google.com', 'Google’s AI assistant, tied in to Gmail, Docs and Search.', 'People who already live in Google’s apps.', ['chat', 'write-text', 'make-image', 'edit-photo', 'summarise-pdf', 'search-web'], 'wia'],
    ['Microsoft Copilot', 'freemium', 'https://copilot.microsoft.com', 'Microsoft’s assistant, built into Windows, Edge and Office.', 'Windows and Microsoft 365 users.', ['chat', 'write-text', 'search-web', 'make-image'], 'wmxia'],
    ['Grok', 'freemium', 'https://grok.com', 'xAI’s assistant, with live access to posts on X.', 'Asking about what people are saying right now.', ['chat', 'search-web', 'make-image'], 'wia', { hn: 'grok' }],
    ['Mistral Vibe', 'freemium', 'https://chat.mistral.ai', 'Work and coding assistant from the French lab Mistral.', 'A European alternative for everyday work.', ['chat', 'write-text', 'summarise-pdf', 'code-agent'], 'wiace', { was: 'Le Chat', hn: 'mistral' }],
    ['DeepSeek', 'free', 'https://chat.deepseek.com', 'Free chat with DeepSeek’s open-weight models.', 'Strong reasoning at no cost.', ['chat', 'write-text'], 'wia'],
    ['Kimi', 'freemium', 'https://www.kimi.com', 'Moonshot AI’s assistant with long context and agents.', 'Reading very long material.', ['chat', 'summarise-pdf', 'slides'], 'wia', { hn: 'kimi' }],
    ['Qwen Chat', 'free', 'https://chat.qwen.ai', 'Free access to Alibaba’s Qwen models.', 'Trying a leading open model family without setup.', ['chat', 'make-image', 'write-text'], 'wmxia', { hn: 'qwen' }],
    ['Meta AI', 'free', 'https://www.meta.ai', 'Meta’s assistant, also inside WhatsApp and Instagram.', 'Quick questions in apps you already use.', ['chat', 'make-image'], 'wia'],
    ['Poe', 'freemium', 'https://poe.com', 'Many AI models behind one subscription, from Quora.', 'Comparing models side by side.', ['chat', 'make-image'], 'wmxia', { hn: 'poe.com' }],
    ['Duck.ai', 'free', 'https://duck.ai', 'Private, no-account chat from DuckDuckGo.', 'Asking something without leaving a trail.', ['chat'], 'w', { hn: 'duck.ai' }],
    ['Lumo', 'freemium', 'https://lumo.proton.me', 'Encrypted assistant from Proton, the makers of Proton Mail.', 'Sensitive questions you’d rather keep private.', ['chat', 'summarise-pdf'], 'wia', { hn: 'proton lumo' }],
  ],
  writing: [
    ['Grammarly', 'freemium', 'https://www.grammarly.com', 'Writing assistant for grammar, tone and rewrites.', 'Catching mistakes everywhere you type.', ['grammar', 'write-text', 'email'], 'wmxiab'],
    ['DeepL', 'freemium', 'https://www.deepl.com', 'Accurate machine translation and writing help.', 'Translating documents that need to read naturally.', ['translate', 'write-text'], 'wmxiabp'],
    ['QuillBot', 'freemium', 'https://quillbot.com', 'Paraphrasing, summarising and grammar tools.', 'Rewording a sentence or shortening a page.', ['write-text', 'grammar', 'summarise-pdf'], 'wmxb'],
    ['LanguageTool', 'freemium', 'https://languagetool.org', 'Open-source grammar checker for 30-plus languages.', 'Checking text in languages other than English.', ['grammar'], 'wmxibs', { repo: 'languagetool-org/languagetool' }],
    ['Google Translate', 'free', 'https://translate.google.com', 'Free translation for text, speech, photos and websites.', 'Travel, signs and rare languages.', ['translate', 'learn'], 'wiab'],
    ['Sudowrite', 'paid', 'https://www.sudowrite.com', 'Writing partner built for fiction.', 'Drafting scenes and getting unstuck on a novel.', ['write-text'], 'w'],
    ['Jasper', 'paid', 'https://www.jasper.ai', 'Marketing copy platform for teams.', 'Keeping campaigns on brand across a team.', ['marketing'], 'wb', { hn: 'jasper ai' }],
    ['Superhuman Mail', 'paid', 'https://superhuman.com', 'Fast email client that drafts replies and sorts your inbox.', 'People who get hundreds of emails a day.', ['email'], 'wmxia', { hn: 'superhuman' }],
    ['Shortwave', 'freemium', 'https://www.shortwave.com', 'Gmail client with AI search and drafting.', 'Finding answers buried in old email.', ['email'], 'wmxia', { hn: 'shortwave email' }],
  ],
  coding: [
    ['Claude Code', 'paid', 'https://claude.com/product/claude-code', 'Coding agent that works in your terminal, editor or browser.', 'Changes that span a whole codebase.', ['code-agent', 'edit-code', 'code-review'], 'wmxlce', { repo: 'anthropics/claude-code' }],
    ['Grok Build', 'freemium', 'https://cursor.com', 'AI-first code editor built on VS Code.', 'Day-to-day coding with AI in every pane.', ['edit-code', 'code-agent'], 'mxlwc', { was: 'Cursor', hn: 'cursor' }],
    ['GitHub Copilot', 'freemium', 'https://github.com/features/copilot', 'AI pair programmer inside your editor and GitHub.', 'Teams already working on GitHub.', ['edit-code', 'code-agent', 'code-review'], 'wec', { hn: 'copilot' }],
    ['Codex', 'freemium', 'https://openai.com/codex', 'OpenAI’s coding agent, in the cloud, terminal and editor.', 'Running several coding tasks at once.', ['code-agent', 'edit-code', 'code-review'], 'wmxce', { repo: 'openai/codex' }],
    ['Devin Desktop', 'freemium', 'https://devin.ai', 'AI code editor and agent command centre from Cognition.', 'Managing local and cloud agents in one place.', ['edit-code', 'code-agent'], 'wmxl', { was: 'Windsurf', hn: 'windsurf' }],
    ['Google Antigravity', 'freemium', 'https://antigravity.google', 'Google’s agent-first development environment.', 'Building with Gemini agents that can use a browser.', ['edit-code', 'code-agent'], 'mxlc', { hn: 'antigravity' }],
    ['Kiro', 'freemium', 'https://kiro.dev', 'Spec-driven AI editor from AWS.', 'Turning requirements into a plan before code.', ['edit-code', 'code-agent'], 'mxlc', { hn: 'kiro' }],
    ['Lovable', 'freemium', 'https://lovable.dev', 'Describe an app and get a working one.', 'Non-developers building a real product.', ['build-app'], 'w', { hn: 'lovable' }],
    ['Bolt', 'freemium', 'https://bolt.new', 'Build and deploy web apps in the browser from a prompt.', 'Fast prototypes with editable code.', ['build-app'], 'w', { hn: 'bolt.new' }],
    ['v0', 'freemium', 'https://v0.app', 'Generate interfaces and full-stack apps, by Vercel.', 'React and Next.js front ends.', ['build-app', 'ui'], 'w', { hn: 'v0 vercel' }],
    ['Replit', 'freemium', 'https://replit.com', 'Browser workspace with an agent that builds and hosts apps.', 'Going from idea to a hosted app in one tab.', ['build-app', 'edit-code', 'learn'], 'wmxia'],
    ['Base44', 'freemium', 'https://base44.com', 'App builder with database and logins included, by Wix.', 'Internal tools without a developer.', ['build-app'], 'w'],
    ['Cline', 'free', 'https://cline.bot', 'Open-source coding agent for VS Code; bring your own model.', 'Full control over which model you use.', ['code-agent', 'edit-code'], 'ec', { repo: 'cline/cline', hn: 'cline' }],
    ['OpenCode', 'free', 'https://opencode.ai', 'Open-source coding agent for the terminal.', 'Using any model provider from the command line.', ['code-agent'], 'cmxl', { repo: 'anomalyco/opencode', hn: 'opencode' }],
    ['Aider', 'free', 'https://aider.chat', 'Open-source pair programming in the terminal.', 'Small, tidy edits committed to git.', ['code-agent', 'edit-code'], 'c', { repo: 'Aider-AI/aider', hn: 'aider' }],
    ['OpenHands', 'freemium', 'https://openhands.dev', 'Open platform for software development agents.', 'Self-hosting an agent for your team.', ['code-agent'], 'wcs', { repo: 'OpenHands/OpenHands' }],
    ['Zed', 'freemium', 'https://zed.dev', 'Very fast code editor with built-in agents.', 'People who find other editors slow.', ['edit-code', 'code-agent'], 'mxl', { repo: 'zed-industries/zed', hn: 'zed editor' }],
    ['Warp', 'freemium', 'https://www.warp.dev', 'Modern terminal with agents built in.', 'Command-line work with help on hand.', ['code-agent'], 'mxlc', { hn: 'warp terminal' }],
    ['JetBrains AI', 'freemium', 'https://www.jetbrains.com/ai', 'Assistant and agent inside IntelliJ, PyCharm and others.', 'JetBrains users who want to stay put.', ['edit-code', 'code-agent'], 'e', { hn: 'jetbrains' }],
    ['CodeRabbit', 'freemium', 'https://www.coderabbit.ai', 'Automatic reviews on every pull request.', 'Catching bugs before a teammate has to.', ['code-review'], 'wec'],
  ],
  design: [
    ['Canva', 'freemium', 'https://www.canva.com', 'Drag-and-drop design with AI tools throughout.', 'Posters, posts and slides without design skills.', ['design', 'slides', 'background', 'edit-photo', 'make-image'], 'wmxia'],
    ['Figma', 'freemium', 'https://www.figma.com', 'Collaborative interface design with AI prototyping.', 'Product teams designing together.', ['ui', 'design', 'build-app', 'diagram'], 'wmx'],
    ['Recraft', 'freemium', 'https://www.recraft.ai', 'Generates vectors, icons and consistent brand images.', 'Logos and icon sets you can edit as SVG.', ['design', 'make-image', 'background'], 'wiap'],
    ['Framer', 'freemium', 'https://www.framer.com', 'Design and publish websites with AI help.', 'Polished marketing sites without code.', ['build-app', 'ui'], 'wmx', { hn: null }],
    ['Spline', 'freemium', 'https://spline.design', '3D design in the browser, with AI generation.', 'Interactive 3D for websites.', ['3d', 'design'], 'wmx', { hn: 'spline 3d' }],
    ['Meshy', 'freemium', 'https://www.meshy.ai', 'Turns text or images into textured 3D models.', 'Game assets and 3D printing.', ['3d'], 'wp'],
    ['Tripo', 'freemium', 'https://www.tripo3d.ai', 'Fast 3D models from a prompt or a photo.', 'Quick drafts to refine in Blender.', ['3d'], 'wp', { hn: 'tripo 3d' }],
    ['Napkin', 'freemium', 'https://www.napkin.ai', 'Turns your text into diagrams and infographics.', 'Explaining an idea with a picture.', ['diagram', 'slides'], 'w', { hn: 'napkin ai' }],
    ['Miro', 'freemium', 'https://miro.com', 'Shared whiteboard that can draft diagrams and summaries.', 'Workshops with a remote team.', ['diagram', 'notes'], 'wmxia', { hn: 'miro' }],
    ['Excalidraw', 'freemium', 'https://excalidraw.com', 'Hand-drawn style whiteboard with text-to-diagram.', 'Sketching an idea in seconds, no account needed.', ['diagram'], 'ws', { repo: 'excalidraw/excalidraw' }],
  ],
  image: [
    ['Midjourney', 'paid', 'https://www.midjourney.com', 'Image generation known for its distinctive look.', 'Artistic, atmospheric pictures.', ['make-image', 'make-video'], 'w'],
    ['Adobe Firefly', 'freemium', 'https://firefly.adobe.com', 'Generative tools built into Photoshop and other Adobe apps.', 'Commercial work inside Adobe’s apps.', ['make-image', 'edit-photo', 'make-video'], 'wia'],
    ['Ideogram', 'freemium', 'https://ideogram.ai', 'Images with accurate, readable lettering.', 'Posters, covers and anything with words in it.', ['make-image', 'design'], 'wip'],
    ['Leonardo.Ai', 'freemium', 'https://leonardo.ai', 'Image and video studio from the Canva group.', 'Game art and consistent styles.', ['make-image', 'make-video', 'upscale'], 'wiap', { hn: 'leonardo.ai' }],
    ['Krea', 'freemium', 'https://www.krea.ai', 'Real-time generation with many models in one place.', 'Sketching and seeing the result as you draw.', ['make-image', 'upscale', 'make-video'], 'w', { hn: 'krea' }],
    ['FLUX', 'paid', 'https://bfl.ai', 'Black Forest Labs’ image models, several with open weights.', 'Realistic images through an API or your own machine.', ['make-image', 'edit-photo', 'model-api'], 'wps', { repo: 'black-forest-labs/flux', hn: 'black forest labs' }],
    ['Photoroom', 'freemium', 'https://www.photoroom.com', 'Product photos with clean or generated backgrounds.', 'Online sellers.', ['background', 'edit-photo'], 'wiap'],
    ['remove.bg', 'freemium', 'https://www.remove.bg', 'Removes an image background in one click.', 'One quick cut-out.', ['background'], 'wp', { hn: 'remove.bg' }],
    ['Clipdrop', 'freemium', 'https://clipdrop.co', 'Quick tools: clean up, relight, uncrop, remove background.', 'Small fixes without opening an editor.', ['edit-photo', 'background', 'upscale'], 'wiap'],
    ['Topaz Labs', 'paid', 'https://www.topazlabs.com', 'Upscaling and noise removal for photos and video.', 'Rescuing soft, noisy or old footage.', ['upscale', 'edit-photo'], 'mxw'],
    ['Upscayl', 'free', 'https://upscayl.org', 'Free, open-source upscaler that runs on your computer.', 'Enlarging images privately.', ['upscale', 'run-local'], 'mxl', { repo: 'upscayl/upscayl' }],
    ['rembg', 'free', 'https://github.com/danielgatis/rembg', 'Open-source background remover for scripts and servers.', 'Processing thousands of images.', ['background', 'run-local'], 'cs', { repo: 'danielgatis/rembg' }],
    ['ComfyUI', 'free', 'https://www.comfy.org', 'Node-based interface for open image and video models.', 'Full control over every step.', ['make-image', 'make-video', 'run-local'], 'mxls', { repo: 'Comfy-Org/ComfyUI' }],
  ],
  video: [
    ['Runway', 'freemium', 'https://runwayml.com', 'Generative video models with proper editing tools.', 'Filmmakers who need control over each shot.', ['make-video', 'edit-video'], 'wip', { hn: null }],
    ['Google Flow', 'freemium', 'https://labs.google/flow', 'Google’s filmmaking tool built on its video models.', 'Scenes with sound and dialogue.', ['make-video', 'edit-video'], 'w', { hn: 'google veo' }],
    ['Kling', 'freemium', 'https://klingai.com', 'Video generator known for realistic motion.', 'Longer clips at a low price.', ['make-video'], 'wiap', { hn: 'kling' }],
    ['Luma', 'freemium', 'https://lumalabs.ai', 'Video from text, images and keyframes.', 'Smooth camera moves and image-to-video.', ['make-video'], 'wip', { hn: 'luma ai' }],
    ['Pika', 'freemium', 'https://pika.art', 'Short, playful clips and effects.', 'Social posts.', ['make-video'], 'wi', { hn: 'pika labs' }],
    ['Hailuo', 'freemium', 'https://hailuoai.video', 'MiniMax’s video generator.', 'Expressive characters and quick tests.', ['make-video'], 'wiap', { hn: 'minimax' }],
    ['PixVerse', 'freemium', 'https://pixverse.ai', 'Video generator with a generous free allowance.', 'Trying AI video without paying.', ['make-video'], 'wiap'],
    ['HeyGen', 'freemium', 'https://www.heygen.com', 'Avatar videos and lip-synced translation.', 'Sales, training and translated video.', ['avatar', 'subtitles'], 'wip'],
    ['Synthesia', 'freemium', 'https://www.synthesia.io', 'Presenter-led training videos from a script.', 'Company training in many languages.', ['avatar', 'subtitles'], 'w'],
    ['Descript', 'freemium', 'https://www.descript.com', 'Edit audio and video by editing the transcript.', 'Podcasts and talking-head video.', ['edit-video', 'transcribe', 'clean-audio', 'subtitles'], 'wmx'],
    ['CapCut', 'freemium', 'https://www.capcut.com', 'Popular editor with auto captions and effects.', 'Short vertical video on a phone.', ['edit-video', 'subtitles', 'background'], 'wmxia'],
    ['OpusClip', 'freemium', 'https://www.opus.pro', 'Cuts long videos into short, captioned clips.', 'Turning a podcast into a week of posts.', ['edit-video', 'subtitles'], 'wia'],
    ['InVideo', 'freemium', 'https://invideo.io', 'Makes a full narrated video from a prompt.', 'Explainers and faceless channels.', ['make-video', 'edit-video'], 'wia'],
    ['Riverside', 'freemium', 'https://riverside.com', 'Records remote interviews in studio quality, then edits them.', 'Video podcasts with remote guests.', ['edit-video', 'transcribe', 'clean-audio'], 'wmia', { hn: 'riverside.fm' }],
  ],
  audio: [
    ['ElevenLabs', 'freemium', 'https://elevenlabs.io', 'Realistic speech, voice cloning and dubbing.', 'Narration that sounds human.', ['speech', 'subtitles', 'transcribe', 'voice-agent', 'music'], 'wiap'],
    ['Suno', 'freemium', 'https://suno.com', 'Full songs from a text prompt.', 'Making a song with no musical training.', ['music'], 'wia'],
    ['Udio', 'freemium', 'https://www.udio.com', 'Music generation with detailed control.', 'Extending and remixing ideas.', ['music'], 'wi'],
    ['Whisper', 'free', 'https://github.com/openai/whisper', 'Open-source speech recognition from OpenAI.', 'Accurate transcription on your own machine.', ['transcribe', 'subtitles', 'run-local'], 'cs', { repo: 'openai/whisper' }],
    ['MacWhisper', 'freemium', 'https://goodsnooze.gumroad.com/l/macwhisper', 'Simple Mac app for private transcription.', 'Transcribing files without uploading them.', ['transcribe', 'subtitles', 'dictate', 'run-local'], 'mi'],
    ['Wispr Flow', 'freemium', 'https://wisprflow.ai', 'Dictation that tidies up what you say, in any app.', 'Writing messages by talking.', ['dictate'], 'mxia'],
    ['Superwhisper', 'freemium', 'https://superwhisper.com', 'Voice-to-text that can run offline.', 'Private dictation.', ['dictate', 'transcribe'], 'mxi'],
    ['Adobe Podcast', 'freemium', 'https://podcast.adobe.com', 'Makes a rough recording sound like a studio.', 'Fixing echo and background noise.', ['clean-audio', 'transcribe'], 'w'],
    ['Krisp', 'freemium', 'https://krisp.ai', 'Removes noise from live calls and takes notes.', 'Calls from noisy places.', ['clean-audio', 'meetings'], 'mxia'],
    ['Auphonic', 'freemium', 'https://auphonic.com', 'Automatic levelling and mastering for speech.', 'Podcasters who want consistent volume.', ['clean-audio', 'transcribe'], 'wp'],
    ['LALAL.AI', 'freemium', 'https://www.lalal.ai', 'Splits a track into vocals and instruments.', 'Karaoke, remixes and samples.', ['clean-audio'], 'wmxliap', { hn: 'lalal' }],
    ['Moises', 'freemium', 'https://moises.ai', 'Practice app that separates parts and finds chords.', 'Musicians learning a song.', ['clean-audio', 'music', 'learn'], 'wmxia'],
    ['Speechify', 'freemium', 'https://speechify.com', 'Reads documents and web pages aloud.', 'Listening instead of reading.', ['speech', 'learn'], 'wmiab'],
    ['Deepgram', 'freemium', 'https://deepgram.com', 'Fast speech-to-text and voice APIs.', 'Adding live transcription to a product.', ['transcribe', 'speech', 'voice-agent', 'model-api'], 'p'],
    ['AssemblyAI', 'freemium', 'https://www.assemblyai.com', 'Speech-to-text API with speaker labels and summaries.', 'Developers working with recorded calls.', ['transcribe', 'model-api'], 'p'],
  ],
  productivity: [
    ['Gemini Notebook', 'freemium', 'https://notebooklm.google.com', 'Research notebook that answers only from your sources.', 'Studying a stack of documents, or hearing them as a podcast.', ['summarise-pdf', 'notes', 'learn', 'papers', 'slides', 'data'], 'wia', { was: 'NotebookLM', hn: 'notebooklm' }],
    ['Notion', 'freemium', 'https://www.notion.com', 'Docs, wikis and databases with AI built in.', 'A team’s shared memory.', ['notes', 'meetings', 'write-text', 'calendar'], 'wmxia', { hn: null }],
    ['Granola', 'freemium', 'https://www.granola.ai', 'AI notepad that fills out your meeting notes.', 'Meetings without a bot joining the call.', ['meetings', 'notes'], 'mxi', { hn: 'granola' }],
    ['Gamma', 'freemium', 'https://gamma.app', 'Presentations, documents and sites from a prompt.', 'A decent-looking deck in minutes.', ['slides', 'build-app', 'design'], 'w', { hn: 'gamma.app' }],
    ['Beautiful.ai', 'paid', 'https://www.beautiful.ai', 'Slides that lay themselves out as you type.', 'Consistent decks across a team.', ['slides'], 'wmx', { hn: 'beautiful.ai' }],
    ['Otter', 'freemium', 'https://otter.ai', 'Live meeting transcription and summaries.', 'Searchable records of every call.', ['meetings', 'transcribe'], 'wiab', { hn: 'otter.ai' }],
    ['Fireflies', 'freemium', 'https://fireflies.ai', 'Records, transcribes and searches meetings.', 'Sales teams that need notes in their CRM.', ['meetings', 'transcribe'], 'wiab', { hn: 'fireflies.ai' }],
    ['Fathom', 'freemium', 'https://fathom.ai', 'Meeting recorder with a strong free plan.', 'Free summaries for individuals.', ['meetings', 'transcribe'], 'wmxi', { hn: 'fathom' }],
    ['Raycast', 'freemium', 'https://www.raycast.com', 'Keyboard launcher with AI commands.', 'Reaching AI from anywhere without leaving the keyboard.', ['chat', 'automate', 'write-text'], 'mxi'],
    ['Reclaim', 'freemium', 'https://reclaim.ai', 'Schedules tasks and habits around your meetings.', 'Protecting focus time in a busy calendar.', ['calendar'], 'w', { hn: 'reclaim.ai' }],
    ['Motion', 'paid', 'https://www.usemotion.com', 'Plans your day automatically from your task list.', 'Too many deadlines, too little time.', ['calendar', 'automate'], 'wmxia', { hn: 'usemotion' }],
    ['ClickUp', 'freemium', 'https://clickup.com', 'Project management with AI search and agents.', 'Teams wanting one tool for everything.', ['calendar', 'notes', 'automate'], 'wmxlia'],
    ['Julius', 'freemium', 'https://julius.ai', 'Chat with a spreadsheet and get charts back.', 'Analysis without formulas or code.', ['data'], 'wia', { hn: 'julius ai' }],
    ['Readwise Reader', 'paid', 'https://readwise.io/read', 'Read-later app with highlights and AI questions.', 'People who save more than they read.', ['notes', 'summarise-pdf', 'learn'], 'wmxiab', { hn: 'readwise' }],
  ],
  research: [
    ['Perplexity', 'freemium', 'https://www.perplexity.ai', 'Answer engine that searches the web and cites sources.', 'Getting a sourced answer quickly.', ['search-web', 'chat', 'summarise-pdf'], 'wmxiab'],
    ['Elicit', 'freemium', 'https://elicit.com', 'Finds papers and pulls the key data into a table.', 'Systematic and literature reviews.', ['papers', 'summarise-pdf'], 'wp', { hn: null }],
    ['Consensus', 'freemium', 'https://consensus.app', 'Answers questions from peer-reviewed research.', 'Checking what the evidence says.', ['papers', 'search-web'], 'wi', { hn: 'consensus.app' }],
    ['Semantic Scholar', 'free', 'https://www.semanticscholar.org', 'Free academic search with short summaries.', 'Finding papers without a subscription.', ['papers'], 'wp'],
    ['alphaXiv', 'free', 'https://www.alphaxiv.org', 'Discuss and question arXiv papers line by line.', 'Understanding a new machine-learning paper.', ['papers', 'summarise-pdf', 'learn'], 'wb'],
    ['SciSpace', 'freemium', 'https://scispace.com', 'Explains papers and helps draft reviews.', 'Students reading outside their field.', ['papers', 'summarise-pdf'], 'wb'],
    ['Scite', 'paid', 'https://scite.ai', 'Shows whether later studies support or dispute a paper.', 'Judging how solid a finding is.', ['papers'], 'wb', { hn: 'scite.ai' }],
    ['Connected Papers', 'freemium', 'https://www.connectedpapers.com', 'Draws a graph of papers similar to one you like.', 'Finding what you missed.', ['papers'], 'w'],
    ['ChatPDF', 'freemium', 'https://www.chatpdf.com', 'Upload a PDF and ask it questions.', 'One document, one question, no setup.', ['summarise-pdf'], 'w'],
    ['Kagi', 'paid', 'https://kagi.com', 'Ad-free search with optional AI answers.', 'Paying for search instead of being the product.', ['search-web', 'translate'], 'wmiab', { hn: 'kagi' }],
    ['Exa', 'freemium', 'https://exa.ai', 'Search engine and API built for AI apps.', 'Giving your own agent web search.', ['search-web', 'scrape', 'model-api'], 'wp', { hn: 'exa search' }],
    ['Wolfram|Alpha', 'freemium', 'https://www.wolframalpha.com', 'Computes exact answers in maths and science.', 'Maths you need to be right.', ['data', 'learn'], 'wiap', { hn: 'wolfram' }],
  ],
  agents: [
    ['n8n', 'freemium', 'https://n8n.io', 'Workflow automation with AI steps; can be self-hosted.', 'Technical teams who want control.', ['automate', 'build-agent'], 'ws', { repo: 'n8n-io/n8n' }],
    ['Zapier', 'freemium', 'https://zapier.com', 'Connects thousands of apps, with AI steps and agents.', 'Automation without any code.', ['automate', 'build-agent', 'support'], 'wb'],
    ['Make', 'freemium', 'https://www.make.com', 'Visual automation builder.', 'Complex flows you can see at a glance.', ['automate', 'build-agent'], 'wmxia', { hn: 'make.com' }],
    ['Activepieces', 'freemium', 'https://www.activepieces.com', 'Open-source alternative to Zapier.', 'Self-hosted automation.', ['automate'], 'ws', { repo: 'activepieces/activepieces' }],
    ['Lindy', 'freemium', 'https://www.lindy.ai', 'AI assistants for email, calls and scheduling.', 'Handing off admin work.', ['automate', 'email', 'meetings', 'support'], 'wi', { hn: 'lindy ai' }],
    ['LangChain', 'free', 'https://www.langchain.com', 'Open-source framework for LLM apps and agents.', 'The widest choice of integrations.', ['build-agent', 'own-data'], 's', { repo: 'langchain-ai/langchain' }],
    ['LlamaIndex', 'freemium', 'https://www.llamaindex.ai', 'Framework for connecting models to documents.', 'Agents that work with messy files.', ['build-agent', 'own-data'], 'sp', { repo: 'run-llama/llama_index' }],
    ['CrewAI', 'freemium', 'https://www.crewai.com', 'Framework for teams of cooperating agents.', 'Splitting work between specialised agents.', ['build-agent'], 'ws', { repo: 'crewAIInc/crewAI' }],
    ['Dify', 'freemium', 'https://dify.ai', 'Open platform for building and running AI apps.', 'Launching an internal AI tool visually.', ['build-agent', 'own-data', 'support'], 'ws', { repo: 'langgenius/dify', hn: 'dify' }],
    ['Langflow', 'free', 'https://www.langflow.org', 'Visual builder for agents and retrieval.', 'Prototyping by connecting blocks.', ['build-agent', 'own-data'], 'mxs', { repo: 'langflow-ai/langflow' }],
    ['Browser Use', 'freemium', 'https://browser-use.com', 'Lets an agent operate a web browser.', 'Automating sites that have no API.', ['build-agent', 'scrape', 'automate'], 'sp', { repo: 'browser-use/browser-use' }],
    ['Firecrawl', 'freemium', 'https://www.firecrawl.dev', 'Turns websites into clean data for models.', 'Feeding web pages to your own AI.', ['scrape', 'own-data'], 'ps', { repo: 'firecrawl/firecrawl' }],
    ['Vapi', 'paid', 'https://vapi.ai', 'Platform for building phone agents.', 'Developers adding voice calls.', ['voice-agent'], 'wp', { hn: 'vapi' }],
    ['Retell AI', 'paid', 'https://www.retellai.com', 'Voice agents for call centres.', 'Answering and routing calls at scale.', ['voice-agent', 'support'], 'wp'],
  ],
  business: [
    ['Fin', 'paid', 'https://fin.ai', 'Customer service agent from the company formerly called Intercom.', 'Support teams with a good help centre.', ['support'], 'wp', { was: 'Intercom', hn: 'intercom' }],
    ['Chatbase', 'freemium', 'https://www.chatbase.co', 'Trains a support chatbot on your site and files.', 'A small business’s first chatbot.', ['support', 'own-data'], 'wp'],
    ['Clay', 'freemium', 'https://www.clay.com', 'Finds and enriches sales leads from many sources.', 'Outbound sales research.', ['scrape', 'marketing', 'automate'], 'w', { hn: 'clay.com' }],
    ['Surfer', 'paid', 'https://surferseo.com', 'Scores and improves articles for search.', 'Content that needs to rank.', ['marketing'], 'wb', { hn: 'surferseo' }],
  ],
  learning: [
    ['Khanmigo', 'paid', 'https://www.khanmigo.ai', 'Khan Academy’s tutor; it guides instead of giving answers.', 'School subjects, and free for many teachers.', ['learn'], 'w', { hn: 'khanmigo' }],
    ['Duolingo', 'freemium', 'https://www.duolingo.com', 'Bite-size language lessons with AI conversation.', 'Building a daily habit.', ['learn', 'translate'], 'wia'],
    ['Speak', 'paid', 'https://www.speak.com', 'Language practice by talking out loud.', 'Getting over the fear of speaking.', ['learn'], 'ia', { hn: 'speak.com' }],
    ['Quizlet', 'freemium', 'https://quizlet.com', 'Flashcards and practice tests from your notes.', 'Revising for an exam.', ['learn', 'summarise-pdf'], 'wia'],
  ],
  developer: [
    ['Hugging Face', 'freemium', 'https://huggingface.co', 'Hub for open models, datasets and demos.', 'Finding a model for almost anything.', ['model-api', 'train', 'run-local'], 'wp', { repo: 'huggingface/transformers' }],
    ['Ollama', 'freemium', 'https://ollama.com', 'Run open models locally with one command.', 'The easiest start with local AI.', ['run-local', 'model-api'], 'mxlc', { repo: 'ollama/ollama' }],
    ['LM Studio', 'free', 'https://lmstudio.ai', 'Desktop app for downloading and chatting with local models.', 'Local AI without the command line.', ['run-local', 'chat'], 'mxl'],
    ['Jan', 'free', 'https://www.jan.ai', 'Open-source ChatGPT-style app that works offline.', 'A private assistant on your laptop.', ['run-local', 'chat'], 'mxl', { repo: 'janhq/jan', hn: 'jan.ai' }],
    ['Open WebUI', 'free', 'https://openwebui.com', 'Self-hosted chat interface for any model.', 'Giving a team one private AI page.', ['run-local', 'own-data', 'chat'], 's', { repo: 'open-webui/open-webui' }],
    ['AnythingLLM', 'freemium', 'https://anythingllm.com', 'Chat with your own documents, locally or hosted.', 'Private document search with no code.', ['run-local', 'own-data', 'summarise-pdf'], 'mxls', { repo: 'Mintplex-Labs/anything-llm' }],
    ['llama.cpp', 'free', 'https://github.com/ggml-org/llama.cpp', 'Fast model inference on ordinary hardware.', 'Squeezing a model onto a small machine.', ['run-local'], 'mxlc', { repo: 'ggml-org/llama.cpp' }],
    ['vLLM', 'free', 'https://vllm.ai', 'High-throughput serving engine for open models.', 'Serving many users from your own GPUs.', ['model-api', 'run-local'], 'ls', { repo: 'vllm-project/vllm' }],
    ['Google AI Studio', 'freemium', 'https://aistudio.google.com', 'Try Gemini models and get an API key.', 'Experimenting with prompts before you build.', ['model-api', 'build-app'], 'wp', { hn: 'ai studio' }],
    ['OpenRouter', 'freemium', 'https://openrouter.ai', 'One API for hundreds of models.', 'Switching models without changing code.', ['model-api'], 'wp'],
    ['Replicate', 'paid', 'https://replicate.com', 'Run open models with a line of code.', 'Adding image or audio models to an app.', ['model-api', 'train'], 'wp', { hn: null }],
    ['fal', 'paid', 'https://fal.ai', 'Fast API for image, video and audio models.', 'Media generation inside your product.', ['model-api', 'make-image', 'make-video'], 'wp', { hn: 'fal.ai' }],
    ['Groq', 'freemium', 'https://groq.com', 'Very fast inference for open models.', 'Apps where every millisecond counts.', ['model-api'], 'wp', { hn: 'groq' }],
    ['Together AI', 'paid', 'https://www.together.ai', 'Cloud for running and tuning open models.', 'Fine-tuning without managing GPUs.', ['model-api', 'train'], 'wp'],
    ['Modal', 'freemium', 'https://modal.com', 'Serverless GPUs driven from Python.', 'Batch jobs and custom models.', ['model-api', 'train'], 'p', { hn: 'modal labs' }],
    ['Google Colab', 'freemium', 'https://colab.research.google.com', 'Notebooks in the browser with free GPU time.', 'Learning machine learning with nothing to install.', ['train', 'data', 'learn'], 'w', { hn: 'colab' }],
    ['Unsloth', 'free', 'https://unsloth.ai', 'Faster fine-tuning with less memory.', 'Tuning a model on one graphics card.', ['train'], 's', { repo: 'unslothai/unsloth' }],
    ['PyTorch', 'free', 'https://pytorch.org', 'The most widely used deep-learning framework.', 'Building models from scratch.', ['train'], 'mxls', { repo: 'pytorch/pytorch' }],
    ['Weights & Biases', 'freemium', 'https://wandb.ai', 'Experiment tracking and evaluation.', 'Teams training many models.', ['train', 'evaluate'], 'wps', { repo: 'wandb/wandb' }],
    ['Langfuse', 'freemium', 'https://langfuse.com', 'Open-source tracing and evaluation for LLM apps.', 'Seeing what your AI app really did.', ['evaluate'], 'wps', { repo: 'langfuse/langfuse' }],
    ['Promptfoo', 'freemium', 'https://www.promptfoo.dev', 'Tests prompts and models, including for security.', 'Checking a prompt change before shipping it.', ['evaluate'], 'cs', { repo: 'promptfoo/promptfoo' }],
    ['Vercel AI SDK', 'free', 'https://ai-sdk.dev', 'TypeScript toolkit for AI features in web apps.', 'Streaming chat in a Next.js site.', ['build-agent', 'model-api'], 's', { repo: 'vercel/ai' }],
    ['LiteLLM', 'freemium', 'https://www.litellm.ai', 'Call any model in one format, with budgets.', 'Controlling model spending across a company.', ['model-api', 'evaluate'], 'sp', { repo: 'BerriAI/litellm' }],
    ['Qdrant', 'freemium', 'https://qdrant.tech', 'Open-source vector database.', 'Search by meaning over your own data.', ['own-data'], 'wsp', { repo: 'qdrant/qdrant' }],
    ['Chroma', 'freemium', 'https://www.trychroma.com', 'Simple open-source search database for AI.', 'A first retrieval project.', ['own-data'], 'sp', { repo: 'chroma-core/chroma', hn: 'chroma database' }],
    ['Pinecone', 'freemium', 'https://www.pinecone.io', 'Managed vector database.', 'Search at scale without running servers.', ['own-data'], 'wp', { hn: 'pinecone' }],
  ],
};

export const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const measured = signals.tools as Record<string, { hn?: number; stars?: number }>;
export const SIGNALS_DATE = signals.date;

export const SEED_TOOLS: Tool[] = (Object.keys(ROWS) as ToolCategory[]).flatMap((category) =>
  ROWS[category].map(([name, pricing, url, tagline, goodFor, tasks, platforms, extra]): Tool => {
    const slug = slugOf(name);
    return {
      id: `tool-${slug}`,
      slug,
      name,
      tagline,
      goodFor,
      category,
      tasks,
      pricing,
      platforms: [...platforms].map((k) => P[k]),
      url,
      origin: 'curated',
      ...(extra?.repo && { repo: extra.repo }),
      ...(extra?.was && { was: extra.was }),
      ...(measured[slug]?.stars && { stars: measured[slug].stars }),
      ...(measured[slug]?.hn && { hnPoints: measured[slug].hn }),
    };
  }),
);

/** What scripts/update-signals.mts should measure for each tool. */
export const SIGNAL_QUERIES = (Object.keys(ROWS) as ToolCategory[]).flatMap((c) => ROWS[c].map((r) => ({ slug: slugOf(r[0]), name: r[0], url: r[2], hn: r[7]?.hn === undefined ? r[0] : r[7].hn, repo: r[7]?.repo })));
