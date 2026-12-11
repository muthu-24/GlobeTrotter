import { describe, expect, jest, test } from '@jest/globals';

import favouritesReducer, {
  addFavourite,
  removeFavourite,
} from '../favouritesSlice';
import { Country } from '../../../types/country';

jest.mock('../services/favouritesStorage', () => ({
  loadFavouritesFromStorage: jest.fn(),
  saveFavouritesToStorage: jest.fn(),
}));

const france: Country = {
  cca2: 'FR',
  name: 'France',
  officialName: 'French Republic',
  flagUrl: 'https://example.com/france.png',
  flagAlt: 'Flag of France',
  region: 'Europe',
  subregion: 'Western Europe',
  capital: 'Paris',
  population: 68000000,
  area: 551695,
};

describe('favourites reducer', () => {
  test('adds a country once and removes it by country code', () => {
    let state = favouritesReducer(undefined, { type: '@@test/init' });

    state = favouritesReducer(state, addFavourite(france));
    expect(state.items).toEqual([france]);
    expect(state.ids).toEqual(['FR']);

    state = favouritesReducer(state, addFavourite(france));
    expect(state.items).toEqual([france]);
    expect(state.ids).toEqual(['FR']);

    state = favouritesReducer(state, removeFavourite('FR'));
    expect(state.items).toEqual([]);
    expect(state.ids).toEqual([]);
  });
});
