import { apiSlice } from '../../store/apiSlice';

export const jobApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/jobs  — public listing
    getJobs: builder.query({
      query: (params = {}) => ({
        url: '/jobs',
        params, // supports: search, workMode, status, etc.
      }),
      providesTags: ['Job'],
    }),

    // GET /api/v1/jobs/:id
    getJobById: builder.query({
      query: (id) => `/jobs/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Job', id }],
    }),

    // POST /api/v1/jobs/:jobId/apply
    applyForJob: builder.mutation({
      query: ({ jobId, ...body }) => ({
        url: `/jobs/${jobId}/apply`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Job'],
    }),

    // GET /api/v1/jobs/applications/me
    getMyApplications: builder.query({
      query: () => '/jobs/applications/me',
      providesTags: ['Job'],
    }),
  }),
});

export const {
  useGetJobsQuery,
  useGetJobByIdQuery,
  useApplyForJobMutation,
  useGetMyApplicationsQuery,
} = jobApiSlice;
