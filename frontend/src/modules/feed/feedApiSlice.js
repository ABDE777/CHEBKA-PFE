import { apiSlice } from '../../store/apiSlice';

export const feedApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/feed — public project timeline
    getFeed: builder.query({
      query: () => '/feed',
      providesTags: ['Project'],
    }),

    // POST /api/v1/interactions/projects/:projectId/like
    toggleLike: builder.mutation({
      query: (projectId) => ({
        url: `/interactions/projects/${projectId}/like`,
        method: 'POST',
      }),
      invalidatesTags: ['Project'],
    }),
  }),
});

export const { useGetFeedQuery, useToggleLikeMutation } = feedApiSlice;
