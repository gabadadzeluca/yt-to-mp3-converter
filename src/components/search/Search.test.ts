import { extractYoutubeId } from './Search';

jest.mock('axios', () => ({
  __esModule: true,
  default: { request: jest.fn() },
}));

describe('extractYoutubeId', () => {
  test.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123&t=42',
    'https://youtube.com/watch?v=dQw4w9WgXcQ',
    'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://music.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123',
    'https://youtu.be/dQw4w9WgXcQ?si=abc123',
    'https://youtu.be/dQw4w9WgXcQ/',
    'https://youtu.be/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/shorts/dQw4w9WgXcQ?si=abc123',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'https://www.youtube.com/live/dQw4w9WgXcQ?feature=share',
    'https://www.youtube.com/v/dQw4w9WgXcQ',
    'youtu.be/dQw4w9WgXcQ?si=abc123',
    '  https://youtu.be/dQw4w9WgXcQ  ',
  ])('parses valid YouTube URL: %s', (input) => {
    expect(extractYoutubeId(input)).toBe('dQw4w9WgXcQ');
  });

  test('accepts a URL instance', () => {
    expect(extractYoutubeId(new URL('https://youtu.be/dQw4w9WgXcQ?si=abc'))).toBe('dQw4w9WgXcQ');
  });

  test.each([
    '',
    '   ',
    'not a url',
    'https://example.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch',
    'https://youtu.be/',
    'https://youtu.be/short',
    'https://youtu.be/invalid-id-too-long',
    'https://www.youtube.com/shorts/',
    'https://www.youtube.com/channel/UC1234567890',
    'javascript:alert(1)',
  ])('returns null for invalid URL: %s', (input) => {
    expect(extractYoutubeId(input)).toBeNull();
  });
});
