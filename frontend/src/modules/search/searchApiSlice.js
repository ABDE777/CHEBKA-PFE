import { apiSlice } from '../../store/apiSlice';

export const searchApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/search - Global semantic search
    searchGlobal: builder.query({
      query: ({ q, limit = 10 }) => ({
        url: '/search',
        params: { q, limit },
      }),
      providesTags: ['Search'],
    }),

    // GET /api/v1/search/talent - Specialized talent search
    searchTalent: builder.query({
      query: ({ q, limit = 10 }) => ({
        url: '/search/talent',
        params: { q, limit },
      }),
      providesTags: ['TalentSearch'],
    }),
  }),
});

export const {
  useSearchGlobalQuery,
  useSearchTalentQuery,
  useLazySearchGlobalQuery,
  useLazySearchTalentQuery,
} = searchApiSlice;
