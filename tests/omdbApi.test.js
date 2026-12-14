import test from 'node:test';
import assert from 'node:assert/strict';
import {
  enrichMoviesWithDetails,
  getMovieDetails,
  searchMovies,
  validateOmdbKey,
} from '../src/services/omdbApi.js';

test('demo mode supports paginated catalog browsing, filtering, and IMDb ID lookup', async () => {
  const page1 = await searchMovies({ query: '*', page: 1, mode: 'demo' });
  assert.equal(page1.items.length, 10);
  assert.equal(page1.totalResults, 26);

  const page3 = await searchMovies({ query: '*', page: 3, mode: 'demo' });
  assert.equal(page3.items.length, 6);

  const seriesOnly = await searchMovies({
    query: '*',
    page: 1,
    type: 'series',
    mode: 'demo',
  });
  assert.ok(seriesOnly.items.every((item) => item.Type === 'series'));
  assert.equal(seriesOnly.totalResults, 3);

  const direct = await searchMovies({ query: 'tt0468569', mode: 'demo' });
  assert.equal(direct.items.length, 1);
  assert.equal(direct.items[0].Title, 'The Dark Knight');

  await assert.rejects(
    () => searchMovies({ query: 'nonexistent-film-xyz', mode: 'demo' }),
    /Movie not found!/,
  );
});

test('live OMDb searchMovies builds expected query params and parses results', async () => {
  let requestedUrl = '';
  const mockFetch = async (url) => {
    requestedUrl = String(url);
    return {
      ok: true,
      json: async () => ({
        Response: 'True',
        totalResults: '42',
        Search: [
          {
            Title: 'Inception',
            Year: '2010',
            imdbID: 'tt1375666',
            Type: 'movie',
            Poster: 'https://example.com/inception.jpg',
          },
        ],
      }),
    };
  };

  const result = await searchMovies({
    query: 'Inception',
    page: 2,
    type: 'movie',
    year: '2010',
    apiKey: 'demoKey99',
    mode: 'live',
    fetchImpl: mockFetch,
  });

  const parsedUrl = new URL(requestedUrl);
  assert.equal(parsedUrl.searchParams.get('apikey'), 'demoKey99');
  assert.equal(parsedUrl.searchParams.get('s'), 'Inception');
  assert.equal(parsedUrl.searchParams.get('page'), '2');
  assert.equal(parsedUrl.searchParams.get('type'), 'movie');
  assert.equal(parsedUrl.searchParams.get('y'), '2010');
  assert.equal(result.totalResults, 42);
  assert.equal(result.items[0].Title, 'Inception');
});

test('live getMovieDetails caches responses and propagates OMDb errors', async () => {
  let callCount = 0;
  const mockFetch = async (url) => {
    callCount += 1;
    const parsed = new URL(String(url));
    if (parsed.searchParams.get('i') === 'tt9999999') {
      return {
        ok: true,
        json: async () => ({ Response: 'False', Error: 'Incorrect IMDb ID.' }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        Response: 'True',
        Title: 'Mock Film',
        imdbID: 'tt7777777',
        Plot: 'Full plot payload.',
        Ratings: [{ Source: 'Internet Movie Database', Value: '8.4/10' }],
      }),
    };
  };

  const first = await getMovieDetails({
    imdbID: 'tt7777777',
    apiKey: 'testkey',
    mode: 'live',
    fetchImpl: mockFetch,
  });
  const second = await getMovieDetails({
    imdbID: 'tt7777777',
    apiKey: 'testkey',
    mode: 'live',
    fetchImpl: mockFetch,
  });

  assert.equal(first.Title, 'Mock Film');
  assert.equal(second.Plot, 'Full plot payload.');
  assert.equal(callCount, 1);

  await assert.rejects(
    () =>
      getMovieDetails({
        imdbID: 'tt9999999',
        apiKey: 'testkey',
        mode: 'live',
        fetchImpl: mockFetch,
      }),
    /Incorrect IMDb ID\./,
  );
});

test('enrichMoviesWithDetails hydrates multiple movies and validateOmdbKey checks responses', async () => {
  const mockFetch = async (url) => {
    const id = new URL(String(url)).searchParams.get('i');
    return {
      ok: true,
      json: async () => ({
        Response: 'True',
        imdbID: id,
        Title: `Title ${id}`,
        Plot: 'Plot',
        imdbRating: '8.1',
      }),
    };
  };

  const loaded = [];
  const map = await enrichMoviesWithDetails({
    items: [{ imdbID: 'tt1000001' }, { imdbID: 'tt1000002' }],
    apiKey: 'testkey',
    mode: 'live',
    onMovieLoaded: (detail) => loaded.push(detail.imdbID),
    fetchImpl: mockFetch,
  });

  assert.equal(Object.keys(map).length, 2);
  assert.deepEqual(loaded.sort(), ['tt1000001', 'tt1000002']);

  const validCheck = await validateOmdbKey('goodkey', mockFetch);
  assert.equal(validCheck.valid, true);

  const invalidCheck = await validateOmdbKey('badkey', async () => ({
    ok: true,
    json: async () => ({ Response: 'False', Error: 'Invalid API key!' }),
  }));
  assert.equal(invalidCheck.valid, false);
  assert.equal(invalidCheck.error, 'Invalid API key!');
});

test('live searchMovies handles IMDb ID queries, missing keys, and HTTP failures', async () => {
  await assert.rejects(
    () => searchMovies({ query: 'Dune', apiKey: '', mode: 'live' }),
    /No API key provided\./,
  );

  await assert.rejects(
    () =>
      searchMovies({
        query: 'Dune',
        apiKey: 'testkey',
        mode: 'live',
        fetchImpl: async () => ({ ok: false, status: 503 }),
      }),
    /OMDb responded with HTTP 503/,
  );

  let directUrl = '';
  const direct = await searchMovies({
    query: 'tt1375666',
    apiKey: 'testkey',
    mode: 'live',
    fetchImpl: async (url) => {
      directUrl = String(url);
      return {
        ok: true,
        json: async () => ({
          Response: 'True',
          Title: 'Inception',
          imdbID: 'tt1375666',
          Plot: 'Dream heist.',
          Ratings: [{ Source: 'Internet Movie Database', Value: '8.8/10' }],
        }),
      };
    },
  });

  const parsed = new URL(directUrl);
  assert.equal(parsed.searchParams.get('i'), 'tt1375666');
  assert.equal(parsed.searchParams.get('plot'), 'full');
  assert.equal(direct.totalResults, 1);
  assert.equal(direct.directMatch?.Title, 'Inception');
});
