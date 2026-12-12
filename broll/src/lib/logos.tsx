// Real full-colour company and product marks for the logo effects (effects/LogoCloud.tsx). The files in src/logos/ come
// from cinetic (github.com/Leonxlnx/cinetic, MIT; src/logos/CINETIC-LICENSE.txt); each file's own source and licence and
// its trademark owner are in src/logos/CREDITS.md. Every mark is its owner's trademark: shown unaltered, only to name
// the product, never as an endorsement. Generated from cinetic's src/logos.ts; to add a mark, put its SVG in
// src/logos/ and a row here.
import L0 from '../logos/airtable.svg';
import L1 from '../logos/android.svg';
import L2 from '../logos/apple.svg';
import L3 from '../logos/apple.dark.svg';
import L4 from '../logos/asana.svg';
import L5 from '../logos/chatgpt.svg';
import L6 from '../logos/chatgpt.dark.svg';
import L7 from '../logos/claude.svg';
import L8 from '../logos/cursor.svg';
import L9 from '../logos/cursor.dark.svg';
import L10 from '../logos/discord.svg';
import L11 from '../logos/docker.svg';
import L12 from '../logos/dropbox.svg';
import L13 from '../logos/figma.svg';
import L14 from '../logos/gemini.svg';
import L15 from '../logos/github.svg';
import L16 from '../logos/github.dark.svg';
import L17 from '../logos/gitlab.svg';
import L18 from '../logos/gmail.svg';
import L19 from '../logos/google.svg';
import L20 from '../logos/google-calendar.svg';
import L21 from '../logos/google-chrome.svg';
import L22 from '../logos/google-docs.svg';
import L23 from '../logos/google-drive.svg';
import L24 from '../logos/google-meet.svg';
import L25 from '../logos/google-sheets.svg';
import L26 from '../logos/google-slides.svg';
import L27 from '../logos/hubspot.svg';
import L28 from '../logos/hugging-face.svg';
import L29 from '../logos/instagram.svg';
import L30 from '../logos/jira.svg';
import L31 from '../logos/linear.svg';
import L32 from '../logos/linear.dark.svg';
import L33 from '../logos/microsoft-excel.svg';
import L34 from '../logos/microsoft-outlook.svg';
import L35 from '../logos/microsoft-teams.svg';
import L36 from '../logos/microsoft-word.svg';
import L37 from '../logos/notion.svg';
import L38 from '../logos/notion.dark.svg';
import L39 from '../logos/nvidia.svg';
import L40 from '../logos/nvidia.dark.svg';
import L41 from '../logos/obsidian.svg';
import L42 from '../logos/openai.svg';
import L43 from '../logos/openai.dark.svg';
import L44 from '../logos/safari.svg';
import L45 from '../logos/salesforce.svg';
import L46 from '../logos/shopify.svg';
import L47 from '../logos/slack.svg';
import L48 from '../logos/spotify.svg';
import L49 from '../logos/stripe.svg';
import L50 from '../logos/telegram.svg';
import L51 from '../logos/trello.svg';
import L52 from '../logos/vercel.svg';
import L53 from '../logos/vercel.dark.svg';
import L54 from '../logos/visual-studio-code.svg';
import L55 from '../logos/whatsapp.svg';
import L56 from '../logos/x.svg';
import L57 from '../logos/x.dark.svg';
import L58 from '../logos/youtube.svg';
import L59 from '../logos/zapier.svg';
import L60 from '../logos/zoom.wordmark.svg';

export type Logo = { id: string; name: string; tile: string; keys: string[]; mark: string; dark?: string };

export const LOGOS: Logo[] = [
    { id: "airtable", name: "Airtable", tile: "none", keys: ["airtable"], mark: L0 },
    { id: "android", name: "Android", tile: "none", keys: ["android"], mark: L1 },
    { id: "apple", name: "Apple", tile: "none", keys: ["apple"], mark: L2, dark: L3 },
    { id: "asana", name: "Asana", tile: "none", keys: ["asana"], mark: L4 },
    { id: "chatgpt", name: "ChatGPT", tile: "none", keys: ["chatgpt"], mark: L5, dark: L6 },
    { id: "claude", name: "Claude", tile: "none", keys: ["claude"], mark: L7 },
    { id: "cursor", name: "Cursor", tile: "none", keys: ["cursor"], mark: L8, dark: L9 },
    { id: "discord", name: "Discord", tile: "none", keys: ["discord"], mark: L10 },
    { id: "docker", name: "Docker", tile: "none", keys: ["docker"], mark: L11 },
    { id: "dropbox", name: "Dropbox", tile: "none", keys: ["dropbox"], mark: L12 },
    { id: "figma", name: "Figma", tile: "none", keys: ["figma"], mark: L13 },
    { id: "gemini", name: "Gemini", tile: "none", keys: ["gemini", "googlegemini"], mark: L14 },
    { id: "github", name: "GitHub", tile: "none", keys: ["github"], mark: L15, dark: L16 },
    { id: "gitlab", name: "GitLab", tile: "none", keys: ["gitlab"], mark: L17 },
    { id: "gmail", name: "Gmail", tile: "none", keys: ["gmail", "googlegmail"], mark: L18 },
    { id: "google", name: "Google", tile: "none", keys: ["google"], mark: L19 },
    { id: "google-calendar", name: "Google Calendar", tile: "none", keys: ["googlecalendar"], mark: L20 },
    { id: "google-chrome", name: "Google Chrome", tile: "none", keys: ["googlechrome", "chrome"], mark: L21 },
    { id: "google-docs", name: "Google Docs", tile: "none", keys: ["googledocs"], mark: L22 },
    { id: "google-drive", name: "Google Drive", tile: "none", keys: ["googledrive"], mark: L23 },
    { id: "google-meet", name: "Google Meet", tile: "none", keys: ["googlemeet"], mark: L24 },
    { id: "google-sheets", name: "Google Sheets", tile: "none", keys: ["googlesheets"], mark: L25 },
    { id: "google-slides", name: "Google Slides", tile: "none", keys: ["googleslides"], mark: L26 },
    { id: "hubspot", name: "HubSpot", tile: "none", keys: ["hubspot"], mark: L27 },
    { id: "hugging-face", name: "Hugging Face", tile: "none", keys: ["huggingface"], mark: L28 },
    { id: "instagram", name: "Instagram", tile: "own", keys: ["instagram"], mark: L29 },
    { id: "jira", name: "Jira", tile: "own", keys: ["jira"], mark: L30 },
    { id: "linear", name: "Linear", tile: "none", keys: ["linear"], mark: L31, dark: L32 },
    { id: "microsoft-excel", name: "Microsoft Excel", tile: "none", keys: ["microsoftexcel", "excel"], mark: L33 },
    { id: "microsoft-outlook", name: "Microsoft Outlook", tile: "none", keys: ["microsoftoutlook", "outlook"], mark: L34 },
    { id: "microsoft-teams", name: "Microsoft Teams", tile: "none", keys: ["microsoftteams", "teams"], mark: L35 },
    { id: "microsoft-word", name: "Microsoft Word", tile: "none", keys: ["microsoftword", "word"], mark: L36 },
    { id: "notion", name: "Notion", tile: "none", keys: ["notion"], mark: L37, dark: L38 },
    { id: "nvidia", name: "NVIDIA", tile: "none", keys: ["nvidia"], mark: L39, dark: L40 },
    { id: "obsidian", name: "Obsidian", tile: "none", keys: ["obsidian"], mark: L41 },
    { id: "openai", name: "OpenAI", tile: "none", keys: ["openai"], mark: L42, dark: L43 },
    { id: "safari", name: "Safari", tile: "none", keys: ["safari"], mark: L44 },
    { id: "salesforce", name: "Salesforce", tile: "none", keys: ["salesforce"], mark: L45 },
    { id: "shopify", name: "Shopify", tile: "none", keys: ["shopify"], mark: L46 },
    { id: "slack", name: "Slack", tile: "none", keys: ["slack"], mark: L47 },
    { id: "spotify", name: "Spotify", tile: "none", keys: ["spotify"], mark: L48 },
    { id: "stripe", name: "Stripe", tile: "own", keys: ["stripe"], mark: L49 },
    { id: "telegram", name: "Telegram", tile: "none", keys: ["telegram"], mark: L50 },
    { id: "trello", name: "Trello", tile: "own", keys: ["trello"], mark: L51 },
    { id: "vercel", name: "Vercel", tile: "none", keys: ["vercel"], mark: L52, dark: L53 },
    { id: "visual-studio-code", name: "Visual Studio Code", tile: "none", keys: ["visualstudiocode", "vscode"], mark: L54 },
    { id: "whatsapp", name: "WhatsApp", tile: "none", keys: ["whatsapp"], mark: L55 },
    { id: "x", name: "X", tile: "none", keys: ["x", "twitter", "xformerlytwitter"], mark: L56, dark: L57 },
    { id: "youtube", name: "YouTube", tile: "none", keys: ["youtube"], mark: L58 },
    { id: "zapier", name: "Zapier", tile: "own", keys: ["zapier"], mark: L59 },
    { id: "zoom", name: "Zoom", tile: "none", keys: ["zoom"], mark: L60 },
];

const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// The mark for a name ("Google Drive", "gdrive", "google-drive"), or null.
export function logoFor(name: string): Logo | null {
    const k = norm(name);
    if (!k) return null;
    return LOGOS.find((l) => norm(l.id) === k || norm(l.name) === k || l.keys.some((x) => norm(x) === k)) || null;
}
