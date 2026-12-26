// What people come to the Tools page to do. Each curated tool lists the tasks it is good
// at; `also` holds other words people type for the same thing.

export const TASKS = {
  chat: { label: 'Ask questions and brainstorm', group: 'Everyday', also: 'chatbot assistant ideas general help talk' },
  'search-web': { label: 'Search the web with sources', group: 'Everyday', also: 'answer engine google citations facts' },
  browse: { label: 'Browse the web with an assistant', group: 'Everyday', also: 'browser sidebar extension tabs pages' },
  translate: { label: 'Translate text', group: 'Everyday', also: 'translation language translator' },
  learn: { label: 'Learn a subject or language', group: 'Everyday', also: 'study tutor homework teach practice flashcards' },
  maths: { label: 'Solve a maths problem', group: 'Everyday', also: 'math algebra calculus equation homework' },
  teach: { label: 'Plan lessons and quizzes', group: 'Everyday', also: 'teacher classroom worksheet school education' },
  dictate: { label: 'Type with my voice', group: 'Everyday', also: 'dictation speech typing voice keyboard' },
  travel: { label: 'Plan a trip', group: 'Everyday', also: 'holiday vacation itinerary flights hotels' },
  resume: { label: 'Write a CV or apply for a job', group: 'Everyday', also: 'resume cover letter career job search application interview' },
  describe: { label: 'Describe what a camera sees', group: 'Everyday', also: 'blind low vision accessibility read signs' },

  'write-text': { label: 'Write or rewrite text', group: 'Writing', also: 'essay article blog draft paraphrase story novel' },
  grammar: { label: 'Fix grammar and spelling', group: 'Writing', also: 'proofread correct style check' },
  marketing: { label: 'Write marketing copy', group: 'Writing', also: 'ads social posts product descriptions seo content' },
  email: { label: 'Handle email faster', group: 'Writing', also: 'inbox reply mail gmail outlook' },
  social: { label: 'Plan social media posts', group: 'Writing', also: 'instagram linkedin tiktok schedule content calendar' },
  seo: { label: 'Get found in search and AI answers', group: 'Writing', also: 'seo ranking keywords backlinks google' },
  'detect-ai': { label: 'Check text for AI or plagiarism', group: 'Writing', also: 'detector originality checker copied' },

  'summarise-pdf': { label: 'Summarise a PDF or document', group: 'Research', also: 'summarize chat with pdf file notes report' },
  papers: { label: 'Find and read research papers', group: 'Research', also: 'literature review academic citations science study' },
  data: { label: 'Analyse data or a spreadsheet', group: 'Research', also: 'excel csv charts statistics analytics' },
  scrape: { label: 'Collect data from websites', group: 'Research', also: 'scraping crawl extract web data' },
  extract: { label: 'Pull text and tables out of documents', group: 'Research', also: 'ocr scan parse pdf invoice receipt convert markdown' },

  'edit-code': { label: 'Write code in an editor', group: 'Coding', also: 'programming ide autocomplete developer' },
  'code-agent': { label: 'Hand a coding task to an agent', group: 'Coding', also: 'terminal cli autonomous bug fix refactor' },
  'build-app': { label: 'Build an app or website from a prompt', group: 'Coding', also: 'no-code no code vibe coding site landing page' },
  'code-review': { label: 'Review code', group: 'Coding', also: 'pull request bugs tests quality' },
  'secure-code': { label: 'Find security holes in code', group: 'Coding', also: 'vulnerability scanner' },
  'write-docs': { label: 'Write documentation or a how-to guide', group: 'Coding', also: 'docs manual sop readme instructions' },

  'make-image': { label: 'Create an image', group: 'Images and design', also: 'generate picture art illustration text to image' },
  'edit-photo': { label: 'Edit or retouch a photo', group: 'Images and design', also: 'photoshop object removal generative fill picture' },
  background: { label: 'Remove a background', group: 'Images and design', also: 'cutout transparent png product photo image picture' },
  upscale: { label: 'Upscale or sharpen an image or video', group: 'Images and design', also: 'enhance resolution denoise quality 4k' },
  design: { label: 'Design graphics or a logo', group: 'Images and design', also: 'poster social media template brand vector icon' },
  ui: { label: 'Design an interface', group: 'Images and design', also: 'wireframe mockup app screen ux prototype figma' },
  '3d': { label: 'Make a 3D model', group: 'Images and design', also: 'mesh three dimensional game asset print' },
  interior: { label: 'Redesign a room', group: 'Images and design', also: 'interior home decor furniture floor plan architecture' },

  'make-video': { label: 'Create a video from text or images', group: 'Video', also: 'generate clip animation text to video film' },
  'edit-video': { label: 'Edit a video', group: 'Video', also: 'cut trim shorts reels tiktok clips' },
  avatar: { label: 'Make a video with an AI presenter', group: 'Video', also: 'avatar talking head training spokesperson' },
  subtitles: { label: 'Add subtitles or dub a video', group: 'Video', also: 'captions translate video dubbing' },

  speech: { label: 'Turn text into speech', group: 'Audio', also: 'voiceover tts narration read aloud voice clone' },
  transcribe: { label: 'Transcribe audio', group: 'Audio', also: 'speech to text transcript interview podcast' },
  music: { label: 'Make music', group: 'Audio', also: 'song beat soundtrack composer' },
  'clean-audio': { label: 'Clean up or split audio', group: 'Audio', also: 'noise removal stems vocals podcast mastering' },

  meetings: { label: 'Take meeting notes', group: 'Work', also: 'zoom teams meet recorder minutes action items' },
  slides: { label: 'Make a presentation', group: 'Work', also: 'powerpoint deck pitch slides' },
  diagram: { label: 'Draw a diagram or chart', group: 'Work', also: 'flowchart whiteboard mind map infographic' },
  notes: { label: 'Organise notes and documents', group: 'Work', also: 'knowledge base wiki second brain' },
  calendar: { label: 'Plan my calendar and tasks', group: 'Work', also: 'schedule time blocking to-do planner' },
  automate: { label: 'Automate repetitive work', group: 'Work', also: 'workflow integration no-code zap' },
  support: { label: 'Answer customers automatically', group: 'Work', also: 'support chatbot helpdesk service sales' },
  sales: { label: 'Find and follow up leads', group: 'Work', also: 'crm prospecting outreach cold customers' },
  contracts: { label: 'Draft or review a contract', group: 'Work', also: 'legal law lawyer agreement nda signature' },
  'voice-agent': { label: 'Build a phone or voice agent', group: 'Work', also: 'call bot ivr telephone' },

  'run-local': { label: 'Run AI on my own computer', group: 'Building with AI', also: 'offline private local llm self-host open source model' },
  'model-api': { label: 'Use AI models through an API', group: 'Building with AI', also: 'inference hosting gpu cloud endpoint' },
  'build-agent': { label: 'Build an AI agent', group: 'Building with AI', also: 'framework tools orchestration mcp langchain' },
  'own-data': { label: 'Search my own data with AI', group: 'Building with AI', also: 'rag vector database embeddings retrieval' },
  train: { label: 'Train or fine-tune a model', group: 'Building with AI', also: 'finetune machine learning dataset experiment' },
  vision: { label: 'Recognise things in images or video', group: 'Building with AI', also: 'computer vision object detection labelling camera' },
  evaluate: { label: 'Test and monitor AI output', group: 'Building with AI', also: 'evals observability tracing prompts' },
} as const satisfies Record<string, { label: string; group: string; also: string }>;

export type TaskId = keyof typeof TASKS;
export const TASK_IDS = Object.keys(TASKS) as TaskId[];
/** Shown as shortcuts before anything is typed. */
export const POPULAR_TASKS: TaskId[] = ['chat', 'make-image', 'edit-code', 'summarise-pdf', 'meetings', 'make-video', 'background', 'slides', 'transcribe', 'build-app', 'music', 'run-local'];
export const TASK_GROUPS = [...new Set(TASK_IDS.map((t) => TASKS[t].group))];
export const isTask = (v: string | null | undefined): v is TaskId => !!v && Object.hasOwn(TASKS, v);
