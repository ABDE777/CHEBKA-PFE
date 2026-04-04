import { apiSlice } from '../../store/apiSlice';

export const companiesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/companies - List all companies
    getCompanies: builder.query({
      query: (params = {}) => ({
        url: '/companies',
        params,
      }),
      providesTags: ['Company'],
    }),

    // GET /api/v1/companies/:id - Get company details
    getCompanyById: builder.query({
      query: (id) => `/companies/${id}`,
      providesTags: (result, error, id) => [{ type: 'Company', id }],
    }),

    // POST /api/v1/companies - Create company
    createCompany: builder.mutation({
      query: (body) => ({
        url: '/companies',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Company'],
    }),

    // PATCH /api/v1/companies/:id - Update company
    updateCompany: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/companies/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Company', id }],
    }),

    // POST /api/v1/companies/:id/verify - Request verification
    requestVerification: builder.mutation({
      query: (companyId) => ({
        url: `/companies/${companyId}/verify`,
        method: 'POST',
      }),
      invalidatesTags: ['Company', 'Verification'],
    }),

    // GET /api/v1/companies/my-memberships - Get user's company memberships
    getMyCompanyMemberships: builder.query({
      query: () => '/companies/my-memberships',
      providesTags: ['CompanyMembership'],
    }),

    // POST /api/v1/companies/:id/join - Request to join a company
    requestJoin: builder.mutation({
      query: ({ companyId, message }) => ({
        url: `/companies/${companyId}/join`,
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: ['CompanyMembership'],
    }),
  }),
});

export const {
  useGetCompaniesQuery,
  useGetCompanyByIdQuery,
  useCreateCompanyMutation,
  useUpdateCompanyMutation,
  useRequestVerificationMutation,
  useGetMyCompanyMembershipsQuery,
  useRequestJoinMutation,
} = companiesApiSlice;
