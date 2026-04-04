import { apiSlice } from '../../store/apiSlice';

export const recommendationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/recommendations/jobs - Get personalized job recommendations
    getJobRecommendations: builder.query({
      query: () => '/recommendations/jobs',
      providesTags: ['JobRecommendation'],
    }),

    // GET /api/v1/recommendations/jobs/:jobId/candidates - Get candidates for a job (recruiters)
    getCandidateRecommendations: builder.query({
      query: (jobId) => `/recommendations/jobs/${jobId}/candidates`,
      providesTags: (result, error, jobId) => [{ type: 'CandidateRecommendation', id: jobId }],
    }),
  }),
});

export const {
  useGetJobRecommendationsQuery,
  useGetCandidateRecommendationsQuery,
} = recommendationsApiSlice;
