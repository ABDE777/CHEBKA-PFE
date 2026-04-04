import { apiSlice } from '../../store/apiSlice';

export const adminApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/admin/stats — Platform statistics
    getAdminStats: builder.query({
      query: () => '/admin/stats',
      providesTags: ['AdminStats'],
    }),

    // GET /api/v1/admin/verifications — List pending company verification requests
    getVerificationRequests: builder.query({
      query: (params = {}) => ({
        url: '/admin/verifications',
        params,
      }),
      providesTags: ['Verification'],
    }),

    // PATCH /api/v1/admin/verifications/:id — Approve or reject verification
    updateVerificationStatus: builder.mutation({
      query: ({ id, status, notes }) => ({
        url: `/admin/verifications/${id}`,
        method: 'PATCH',
        body: { status, notes },
      }),
      invalidatesTags: ['Verification', 'AdminStats'],
    }),

    // GET /api/v1/admin/reports — List all content reports
    getReports: builder.query({
      query: (params = {}) => ({
        url: '/admin/reports',
        params,
      }),
      providesTags: ['Report'],
    }),

    // PATCH /api/v1/admin/reports/:id — Update report status
    updateReportStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/admin/reports/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Report', 'AdminStats'],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetVerificationRequestsQuery,
  useUpdateVerificationStatusMutation,
  useGetReportsQuery,
  useUpdateReportStatusMutation,
} = adminApiSlice;
