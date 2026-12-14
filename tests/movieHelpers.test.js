import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPaginationRange,
  cleanField,
  formatErrorMessage,
  getPaginationMeta,
  isAvailable,
  isImdbId,
  maskApiKey,
  normalizePosterUrl,
  parseRatings,
  splitListField,
  validateYearInput,
} from '../src/utils/movieHelpers.js';

test('isAvailable and cleanField handle OMDb N/A sentinel values', () => {
  assert.equal(isAvailable('N/A'), false);
  assert.equal(isAvailable(' n/a '), false);
  assert.equal(isAvailable(''), false);
  assert.equal(isAvailable(null), false);
  assert.equal(isAvailable('Christopher Nolan'), true);
  assert.equal(cleanField('N/A', 'Unknown'), 'Unknown');
  assert.equal(cleanField('  148 min  '), '148 min');
});

test('normalizePosterUrl upgrades http URLs and returns null for N/A', () => {
  assert.equal(normalizePosterUrl('N/A'), null);
  assert.equal(
    normalizePosterUrl('http://ia.media-imdb.com/images/M/poster.jpg'),
    'https://ia.media-imdb.com/images/M/poster.jpg',
  );
  assert.equal(normalizePosterUrl('/posters/tt0468569.svg'), '/posters/tt0468569.svg');
});

test('isImdbId and validateYearInput validate search inputs', () => {
  assert.equal(isImdbId('tt0468569'), true);
  assert.equal(isImdbId('TT15239678'), true);
  assert.equal(isImdbId('batman'), false);

  assert.deepEqual(validateYearInput(''), { valid: true, value: '' });
  assert.deepEqual(validateYearInput('2024'), { valid: true, value: '2024' });
  assert.equal(validateYearInput('20').valid, false);
  assert.equal(validateYearInput('1800').valid, false);
});

test('splitListField splits comma-separated credits safely', () => {
  assert.deepEqual(splitListField('Action, Drama, Sci-Fi'), ['Action', 'Drama', 'Sci-Fi']);
  assert.deepEqual(splitListField('N/A'), []);
});

test('parseRatings normalizes IMDb, Rotten Tomatoes, Metacritic, and extra sources', () => {
  const parsed = parseRatings({
    imdbRating: '9.0',
    imdbVotes: '2,945,112',
    Metascore: '84',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '9.0/10' },
      { Source: 'Rotten Tomatoes', Value: '94%' },
      { Source: 'Metacritic', Value: '84/100' },
      { Source: 'Letterboxd', Value: '4.5/5' },
    ],
  });

  assert.equal(parsed.imdb.score, 9.0);
  assert.equal(parsed.imdb.display, '9.0');
  assert.equal(parsed.imdb.percent, 90);
  assert.equal(parsed.imdb.votes, '2,945,112');
  assert.equal(parsed.rottenTomatoes.score, 94);
  assert.equal(parsed.rottenTomatoes.status, 'certified');
  assert.equal(parsed.metacritic.score, 84);
  assert.equal(parsed.metacritic.tier, 'favorable');
  assert.equal(parsed.allSources.length, 4);
  assert.equal(parsed.allSources[3].percent, 90);
});

test('parseRatings handles missing or N/A ratings gracefully', () => {
  const parsed = parseRatings({
    imdbRating: 'N/A',
    imdbVotes: 'N/A',
    Metascore: 'N/A',
    Ratings: [],
  });

  assert.equal(parsed.imdb.display, null);
  assert.equal(parsed.rottenTomatoes.display, null);
  assert.equal(parsed.metacritic.display, null);
});

test('getPaginationMeta and buildPaginationRange enforce OMDb 100-page ceiling', () => {
  const meta = getPaginationMeta('1450', 2);
  assert.equal(meta.totalCount, 1450);
  assert.equal(meta.totalPages, 145);
  assert.equal(meta.reachablePages, 100);
  assert.equal(meta.isCappedByOmdb, true);
  assert.equal(meta.startIndex, 11);
  assert.equal(meta.endIndex, 20);

  assert.deepEqual(buildPaginationRange(1, 3), [1, 2, 3]);
  assert.deepEqual(buildPaginationRange(5, 20), [
    1,
    'ellipsis-left',
    4,
    5,
    6,
    'ellipsis-right',
    20,
  ]);
  assert.deepEqual(buildPaginationRange(1, 20), [
    1,
    2,
    'ellipsis-right',
    20,
  ]);
});

test('formatErrorMessage and maskApiKey produce actionable user strings', () => {
  assert.equal(formatErrorMessage('Invalid API key!').code, 'INVALID_KEY');
  assert.equal(formatErrorMessage('Movie not found!').code, 'NOT_FOUND');
  assert.equal(formatErrorMessage('Too many results.').code, 'TOO_MANY_RESULTS');
  assert.equal(maskApiKey('abcd1234'), 'ab••••34');
});
