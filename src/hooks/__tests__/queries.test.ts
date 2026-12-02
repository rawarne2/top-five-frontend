jest.mock('../../api/apiClient', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));
jest.mock('../../utils/secureStoreManager', () => ({
  getSecureStoreUID: jest.fn(),
}));

import apiClient from '../../api/apiClient';
import { fetchMatches, fetchPotentialMatches, toList } from '../queries';

const mockedGet = (apiClient as unknown as { get: jest.Mock }).get;

describe('toList', () => {
  it('accepts every list shape the backend can return', () => {
    expect(toList([1, 2])).toEqual([1, 2]);
    expect(toList({ matches: [1] })).toEqual([1]);
    expect(
      toList({ count: 1, next: null, previous: null, results: [1] })
    ).toEqual([1]);
    expect(toList(undefined)).toEqual([]);
    expect(toList({})).toEqual([]);
  });
});

describe('list queries tolerate pagination', () => {
  beforeEach(() => jest.clearAllMocks());

  it('potential matches: legacy array and paginated page', async () => {
    mockedGet.mockResolvedValueOnce({ data: [{ id: 1 }] });
    expect(await fetchPotentialMatches()).toEqual([{ id: 1 }]);
    mockedGet.mockResolvedValueOnce({
      data: { count: 1, next: null, previous: null, results: [{ id: 1 }] },
    });
    expect(await fetchPotentialMatches()).toEqual([{ id: 1 }]);
  });

  it('matches: legacy `{ matches }` and paginated page', async () => {
    mockedGet.mockResolvedValueOnce({ data: { matches: [{ id: 1 }] } });
    expect(await fetchMatches()).toEqual([{ id: 1 }]);
    mockedGet.mockResolvedValueOnce({
      data: { count: 1, next: null, previous: null, results: [{ id: 1 }] },
    });
    expect(await fetchMatches()).toEqual([{ id: 1 }]);
  });
});
