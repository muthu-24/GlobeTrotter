import { afterEach, describe, expect, jest, test } from '@jest/globals';

import { fetchCountriesPage } from '../countriesService';
import { RestCountryV5ApiItem } from '../../../../types/country';

const sampleCountry: RestCountryV5ApiItem = {
  names: {
    common: 'Exampleland',
    official: 'Republic of Exampleland',
  },
  codes: {
    alpha_2: 'EX',
  },
  region: 'Europe',
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('fetchCountriesPage', () => {
  test('uses the returned object count and total when page metadata is sparse', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            objects: [sampleCountry, { ...sampleCountry, codes: { alpha_2: 'EY' } }],
            meta: { total: 31 },
          },
        }),
        { status: 200 }
      )
    );

    const page = await fetchCountriesPage(15);
    const requestedUrl = new URL(String(fetchMock.mock.calls[0][0]));

    expect(requestedUrl.searchParams.get('limit')).toBe('15');
    expect(requestedUrl.searchParams.get('offset')).toBe('15');
    expect(page.nextOffset).toBe(17);
    expect(page.hasMore).toBe(true);
    expect(page.countries).toHaveLength(2);
  });

  test('stops when the API reports a one-item final page', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            _demo: { message: 'Demo response' },
            objects: [sampleCountry],
            meta: { total: 1, request_id: 'demo-request' },
          },
        }),
        { status: 200 }
      )
    );

    const page = await fetchCountriesPage(0);

    expect(page.nextOffset).toBe(1);
    expect(page.hasMore).toBe(false);
    expect(page.countries).toHaveLength(1);
  });
});
