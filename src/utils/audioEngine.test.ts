import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTime,
  parseYouTubeInput,
  getNextTrackIndex,
  getPreviousTrackIndex,
  createShuffledIndices,
  EQUALIZER_PRESETS,
} from './audioEngine';

test('formatTime formats seconds properly', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(5), '0:05');
  assert.equal(formatTime(65), '1:05');
  assert.equal(formatTime(215), '3:35');
  assert.equal(formatTime(3665), '1:01:05');
  assert.equal(formatTime(-10), '0:00');
  assert.equal(formatTime(NaN), '0:00');
});

test('parseYouTubeInput detects standard YouTube watch URLs', () => {
  const result = parseYouTubeInput('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(result.isYouTube, true);
  assert.equal(result.videoId, 'dQw4w9WgXcQ');
});

test('parseYouTubeInput detects short youtu.be URLs', () => {
  const result = parseYouTubeInput('https://youtu.be/kJQP7kiw5Fk?si=abc123');
  assert.equal(result.isYouTube, true);
  assert.equal(result.videoId, 'kJQP7kiw5Fk');
});

test('parseYouTubeInput detects YouTube Music links', () => {
  const result = parseYouTubeInput('https://music.youtube.com/watch?v=9bZkp7q19f0');
  assert.equal(result.isYouTube, true);
  assert.equal(result.videoId, '9bZkp7q19f0');
});

test('parseYouTubeInput detects bare 11-char video IDs', () => {
  const result = parseYouTubeInput('dQw4w9WgXcQ');
  assert.equal(result.isYouTube, true);
  assert.equal(result.videoId, 'dQw4w9WgXcQ');
});

test('parseYouTubeInput handles regular text queries', () => {
  const result = parseYouTubeInput('The Weeknd Blinding Lights');
  assert.equal(result.isYouTube, false);
  assert.equal(result.videoId, undefined);
  assert.equal(result.cleanQuery, 'The Weeknd Blinding Lights');
});

test('getNextTrackIndex handles linear playback and repeat modes', () => {
  // Linear next
  assert.equal(getNextTrackIndex(0, 5, false, 'off'), 1);
  assert.equal(getNextTrackIndex(3, 5, false, 'off'), 4);
  // End of queue with repeat off
  assert.equal(getNextTrackIndex(4, 5, false, 'off'), -1);
  // End of queue with repeat all
  assert.equal(getNextTrackIndex(4, 5, false, 'all'), 0);
  // Repeat one repeats same track
  assert.equal(getNextTrackIndex(2, 5, false, 'one'), 2);
});

test('getPreviousTrackIndex restarts track if played > 3 seconds', () => {
  // Played > 3 seconds -> restart current
  const resultRestart = getPreviousTrackIndex(2, 5, 4.5, false);
  assert.equal(resultRestart.nextIndex, 2);
  assert.equal(resultRestart.shouldRestart, true);

  // Played <= 3 seconds -> go to previous
  const resultPrev = getPreviousTrackIndex(2, 5, 1.2, false);
  assert.equal(resultPrev.nextIndex, 1);
  assert.equal(resultPrev.shouldRestart, false);

  // At first track, wrap around to last
  const resultFirst = getPreviousTrackIndex(0, 5, 0.5, false);
  assert.equal(resultFirst.nextIndex, 4);
  assert.equal(resultFirst.shouldRestart, false);
});

test('createShuffledIndices creates a permutation containing all indices', () => {
  const shuffled = createShuffledIndices(5, 2);
  assert.equal(shuffled.length, 5);
  assert.equal(shuffled[0], 2); // First index preserved if specified
  const sorted = [...shuffled].sort((a, b) => a - b);
  assert.deepEqual(sorted, [0, 1, 2, 3, 4]);
});

test('EQUALIZER_PRESETS has valid definitions', () => {
  assert.ok(EQUALIZER_PRESETS.length >= 5);
  const flat = EQUALIZER_PRESETS.find((p) => p.id === 'flat');
  assert.ok(flat);
  assert.equal(flat.bass, 0);
});
