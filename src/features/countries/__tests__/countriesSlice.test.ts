import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, jest, test } from '@jest/globals';

import countriesReducer, {
  fetchCountries,
  loadMoreCountries,
  refreshCountries,
  setSearchQuery,
  setSelectedRegion,
} from '../countriesSlice';
import { fetchCountriesPage } from '../services/countriesService';
import { Country } from '../../../types/country';
import { CountriesPage } from '../services/countriesService';

jest.mock('../services/countriesService', () => {
  const actual =
    jest.requireActual<typeof import('../services/countriesService')>(
      '../services/countriesService'
    );
  return {
    ...actual,
    fetchCountriesPage: jest.fn(),
  };
});

const fetchCountriesPageMock = jest.mocked(fetchCountriesPage);

const france: Country = {
  cca2: 'FR',
  name: 'France',
  officialName: 'French Republic',
  flagUrl: '',
  flagAlt: '',
  region: 'Europe',
  subregion: 'Western Europe',
  capital: 'Paris',
  population: 68000000,
  area: 551695,
};

const canada: Country = {
  ...france,
  cca2: 'CA',
  name: 'Canada',
  officialName: 'Canada',
  region: 'Americas',
  subregion: 'North America',
  capital: 'Ottawa',
};

const finland: Country = {
  ...france,
  cca2: 'FI',
  name: 'Finland',
  officialName: 'Republic of Finland',
  capital: 'Helsinki',
};

function createStore() {
  return configureStore({
    reducer: { countries: countriesReducer },
  });
}

function page(
  countries: Country[],
  nextOffset: number,
  hasMore: boolean
): CountriesPage {
  return { countries, nextOffset, hasMore };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

beforeEach(() => {
  fetchCountriesPageMock.mockReset();
});

describe('countries pagination', () => {
  test('requests the next offset, appends unique countries, and reapplies active filters', async () => {
    fetchCountriesPageMock
      .mockResolvedValueOnce(page([france], 15, true))
      .mockResolvedValueOnce(page([canada, france], 30, false));
    const store = createStore();

    await store.dispatch(fetchCountries());
    store.dispatch(setSearchQuery('can'));
    store.dispatch(setSelectedRegion('Americas'));
    await store.dispatch(loadMoreCountries());

    expect(fetchCountriesPageMock).toHaveBeenNthCalledWith(1, 0);
    expect(fetchCountriesPageMock).toHaveBeenNthCalledWith(2, 15);
    expect(store.getState().countries.allCountries).toEqual([canada, france]);
    expect(store.getState().countries.displayedCountries).toEqual([canada]);
    expect(store.getState().countries.hasMore).toBe(false);
  });

  test('allows one load-more request at a time and ignores it after refresh starts', async () => {
    const pendingPage = deferred<CountriesPage>();
    fetchCountriesPageMock
      .mockResolvedValueOnce(page([france], 15, true))
      .mockReturnValueOnce(pendingPage.promise)
      .mockResolvedValueOnce(page([finland], 15, true));
    const store = createStore();

    await store.dispatch(fetchCountries());
    const loadMoreRequest = store.dispatch(loadMoreCountries());
    const duplicateRequest = await store.dispatch(loadMoreCountries());

    expect(duplicateRequest.meta.requestStatus).toBe('rejected');
    if (duplicateRequest.meta.requestStatus === 'rejected') {
      expect(duplicateRequest.meta.condition).toBe(true);
    }

    await store.dispatch(refreshCountries());
    pendingPage.resolve(page([canada], 30, true));
    await loadMoreRequest;

    expect(fetchCountriesPageMock).toHaveBeenCalledTimes(3);
    expect(store.getState().countries.allCountries).toEqual([finland]);
    expect(store.getState().countries.nextOffset).toBe(15);
  });

  test('keeps the failed page offset so the user can retry', async () => {
    fetchCountriesPageMock
      .mockResolvedValueOnce(page([france], 15, true))
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce(page([canada], 30, false));
    const store = createStore();

    await store.dispatch(fetchCountries());
    await store.dispatch(loadMoreCountries());

    expect(store.getState().countries.isLoadingMore).toBe(false);
    expect(store.getState().countries.loadMoreError).toBe(
      'Network unavailable'
    );
    expect(store.getState().countries.nextOffset).toBe(15);

    await store.dispatch(loadMoreCountries());

    expect(fetchCountriesPageMock).toHaveBeenLastCalledWith(15);
    expect(store.getState().countries.allCountries).toEqual([canada, france]);
    expect(store.getState().countries.loadMoreError).toBeNull();
  });

  test('refresh replaces the first page and preserves search and region filters', async () => {
    fetchCountriesPageMock
      .mockResolvedValueOnce(page([france], 15, true))
      .mockResolvedValueOnce(page([finland, canada], 2, true));
    const store = createStore();

    await store.dispatch(fetchCountries());
    store.dispatch(setSearchQuery('fin'));
    store.dispatch(setSelectedRegion('Europe'));
    await store.dispatch(refreshCountries());

    expect(fetchCountriesPageMock).toHaveBeenLastCalledWith(0);
    expect(store.getState().countries.searchQuery).toBe('fin');
    expect(store.getState().countries.selectedRegion).toBe('Europe');
    expect(store.getState().countries.allCountries).toEqual([canada, finland]);
    expect(store.getState().countries.displayedCountries).toEqual([finland]);
    expect(store.getState().countries.nextOffset).toBe(2);
    expect(store.getState().countries.hasMore).toBe(true);
  });
});
