import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Initialize GoogleGenAI client
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper for checking API key
function checkApiKey(res: express.Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(403).json({
      error: 'GEMINI_API_KEY is not configured. Please set your API key in Settings > Secrets.',
    });
    return false;
  }
  return true;
}

// 1. Music Search Endpoint (Uses iTunes Search API for real audio preview streams and metadata)
app.get('/api/search', async (req, res) => {
  try {
    const query = (req.query.q as string) || '';
    if (!query.trim()) {
      return res.json({ results: [] });
    }

    const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&entity=song&limit=25`;

    const response = await fetch(itunesUrl, {
      headers: {
        'User-Agent': 'YMusic-iOS/1.0',
      },
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Failed to fetch music search results.' });
    }

    const data = await response.json();
    const tracks = (data.results || []).map((item: any) => ({
      id: String(item.trackId || item.collectionId || Math.random()),
      title: item.trackName || item.collectionName || 'Unknown Title',
      artist: item.artistName || 'Unknown Artist',
      album: item.collectionName || 'Single',
      artwork: (item.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
      artworkSmall: item.artworkUrl60 || item.artworkUrl100,
      streamUrl: item.previewUrl || '',
      duration: Math.round((item.trackTimeMillis || 30000) / 1000),
      genre: item.primaryGenreName || 'Music',
      releaseDate: item.releaseDate ? item.releaseDate.substring(0, 10) : '',
      source: 'preview',
      isDownloaded: false,
    }));

    return res.json({ results: tracks });
  } catch (err: any) {
    console.error('Search error:', err);
    return res.status(500).json({ error: err.message || 'Error executing search.' });
  }
});

// 2. Curated Trending Music Charts
app.get('/api/trending', async (req, res) => {
  try {
    const genre = (req.query.genre as string) || 'all';
    let term = 'top hits 2026';
    if (genre === 'hiphop') term = 'hip hop rap hits';
    if (genre === 'lofi') term = 'lofi chill beats';
    if (genre === 'pop') term = 'pop billboard hits';
    if (genre === 'rock') term = 'modern rock indie';
    if (genre === 'electronic') term = 'electronic dance edm synthwave';
    if (genre === 'rnb') term = 'r&b soul groove';

    const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(
      term
    )}&entity=song&limit=30`;

    const response = await fetch(itunesUrl, {
      headers: { 'User-Agent': 'YMusic-iOS/1.0' },
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Failed to fetch trending songs' });
    }

    const data = await response.json();
    const tracks = (data.results || []).map((item: any) => ({
      id: String(item.trackId || Math.random()),
      title: item.trackName || 'Featured Track',
      artist: item.artistName || 'Popular Artist',
      album: item.collectionName || 'Featured Album',
      artwork: (item.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
      artworkSmall: item.artworkUrl60 || item.artworkUrl100,
      streamUrl: item.previewUrl || '',
      duration: Math.round((item.trackTimeMillis || 30000) / 1000),
      genre: item.primaryGenreName || 'Top Chart',
      releaseDate: item.releaseDate ? item.releaseDate.substring(0, 10) : '',
      source: 'preview',
      isDownloaded: false,
    }));

    return res.json({ results: tracks });
  } catch (err: any) {
    console.error('Trending fetch error:', err);
    return res.status(500).json({ error: err.message || 'Error fetching trending.' });
  }
});

// 3. Deep Song Analysis & Reasoning (Gemini 4 Carbon with ThinkingLevel.HIGH)
// Deeply analyzes composition, lyrics, emotional resonance, tempo/rhythm structure, and production trivia
app.post('/api/ai/deep-analysis', async (req, res) => {
  if (!checkApiKey(res)) return;

  try {
    const { title, artist, genre, lyricsSnippet } = req.body;
    if (!title || !artist) {
      return res.status(400).json({ error: 'Song title and artist are required.' });
    }

    const prompt = `Perform an in-depth musicological and lyrical analysis of the following song:
Title: "${title}"
Artist: "${artist}"
Genre: "${genre || 'Not specified'}"
${lyricsSnippet ? `Known Lyrics/Vibe: "${lyricsSnippet}"` : ''}

Provide a comprehensive, high-thinking breakdown formatted as valid JSON with the following exact keys:
{
  "summary": "A 2-3 sentence overview of why this track stands out in modern music.",
  "moodAndAtmosphere": "Detailed description of the emotional climate, vibe, and psychoacoustic feel.",
  "musicalArrangement": {
    "keyAndTempo": "Estimated key, BPM, and rhythmic feel (e.g. 120 BPM, syncopated 4/4 trap groove).",
    "instrumentation": "Key instruments, synthesizers, drum patterns, or acoustic textures.",
    "productionStyle": "Mixing aesthetic, vocal processing (reverb/autotune/dry), spatial width, and audio mastering traits."
  },
  "lyricalThemes": [
    {
      "theme": "Core theme name",
      "interpretation": "Deep poetic meaning and subtext analysis."
    }
  ],
  "curatedListeningMoments": [
    "Ideal setting 1 (e.g. Night highway drive at 2 AM with city lights)",
    "Ideal setting 2",
    "Ideal setting 3"
  ],
  "similarRecommendations": [
    { "title": "Track Name", "artist": "Artist Name", "reason": "Why a fan of this song will love it" },
    { "title": "Track Name", "artist": "Artist Name", "reason": "Why a fan of this song will love it" },
    { "title": "Track Name", "artist": "Artist Name", "reason": "Why a fan of this song will love it" }
  ]
}

Ensure the response is ONLY valid JSON without Markdown code fences.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-carbon',
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '{}';
    let parsedData;
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      // In case of any wrapping
      const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(cleaned);
    }

    return res.json({ analysis: parsedData });
  } catch (err: any) {
    console.error('Deep Analysis Gemini error:', err);
    return res.status(500).json({
      error: err.message || 'Failed to generate song analysis with Gemini.',
    });
  }
});

// 4. Smart DJ Playlist Synthesizer (Gemini 4 Carbon with ThinkingLevel.HIGH)
// Generates personalized themed playlists with smooth transitions and deep reasoning
app.post('/api/ai/smart-dj', async (req, res) => {
  if (!checkApiKey(res)) return;

  try {
    const { vibePrompt, targetLength, currentTrack } = req.body;
    if (!vibePrompt) {
      return res.status(400).json({ error: 'A vibe or mood prompt is required.' });
    }

    const prompt = `You are YMusic AI Smart DJ. A user is asking for a custom soundtrack on their iPhone.
User Request/Vibe: "${vibePrompt}"
${currentTrack ? `Currently Playing Seed Track: "${currentTrack.title}" by ${currentTrack.artist}` : ''}
Desired Track Count: ${targetLength || 6}

Use deep reasoning to synthesize the perfect progression curve (warmup, build-up, peak energy, mellow cool-down).
Format the response strictly as JSON with this structure:
{
  "playlistTitle": "Catchy Creative Title (e.g., Midnight Tokyo Expressway)",
  "curatorNote": "Deep reasoning explaining why these tracks were chosen and how the tempo/mood transitions flow.",
  "recommendedTracks": [
    {
      "title": "Song Title",
      "artist": "Artist Name",
      "genre": "Genre",
      "transitionNote": "Why this track connects seamlessly with the previous one"
    }
  ]
}

Return ONLY raw JSON without markdown formatting.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-carbon',
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '{}';
    let parsedData;
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(cleaned);
    }

    return res.json({ playlist: parsedData });
  } catch (err: any) {
    console.error('Smart DJ error:', err);
    return res.status(500).json({
      error: err.message || 'Failed to synthesize playlist with Smart DJ.',
    });
  }
});

// 5. Natural Language Song Finder (Gemini 4 Hydrogen for fast response)
app.post('/api/ai/find-song', async (req, res) => {
  if (!checkApiKey(res)) return;

  try {
    const { naturalQuery } = req.body;
    if (!naturalQuery) {
      return res.status(400).json({ error: 'Query is required.' });
    }

    const prompt = `Identify the exact song the user is describing or remembering:
User description: "${naturalQuery}"

Return JSON with:
{
  "likelyTracks": [
    {
      "title": "Exact Title",
      "artist": "Exact Artist",
      "confidence": "high|medium|low",
      "explanation": "Brief explanation of why this matches"
    }
  ],
  "itunesSearchTerm": "Optimized concise search term to query the music catalog"
}

Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '{}';
    let parsedData;
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(cleaned);
    }

    return res.json(parsedData);
  } catch (err: any) {
    console.error('Song Finder error:', err);
    return res.status(500).json({
      error: err.message || 'Failed to identify song.',
    });
  }
});

// Vite middleware or Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YMusic for iOS server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
});
