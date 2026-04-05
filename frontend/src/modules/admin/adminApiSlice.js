import { apiSlice } from '../../store/apiSlice';

export const adminApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/admin/users — List all users with filtering
    getAllUsers: builder.query({
      query: (params = {}) => ({
        url: '/admin/users',
        params,
      }),
      providesTags: ['AdminUser'],
    }),

    // PATCH /api/v1/admin/users/:id — Update user (role, status, etc.)
    updateUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/admin/users/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['AdminUser', 'AdminStats'],
    }),

    // DELETE /api/v1/admin/users/:id — Delete user
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/admin/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminUser', 'AdminStats'],
    }),

    // POST /api/v1/admin/users — Create user
    createUser: builder.mutation({
      query: (body) => ({
        url: '/admin/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AdminUser', 'AdminStats'],
    }),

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

    // GET /api/v1/admin/analytics — Comprehensive platform analytics with charts
    getAdminAnalytics: builder.query({
      query: () => '/admin/analytics',
      providesTags: ['AdminStats'],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAdminAnalyticsQuery,
  useGetAllUsersQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useCreateUserMutation,
  useGetVerificationRequestsQuery,
  useUpdateVerificationStatusMutation,
  useGetReportsQuery,
  useUpdateReportStatusMutation,
} = adminApiSlice;
