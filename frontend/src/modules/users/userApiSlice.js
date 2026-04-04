import { apiSlice } from '../../store/apiSlice';

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/users/me  — full user + skills
    getMe: builder.query({
      query: () => '/users/me',
      providesTags: ['User'],
    }),

    // GET /api/v1/users/profile  — profile metadata
    getProfile: builder.query({
      query: () => '/users/profile',
      providesTags: ['Profile'],
    }),

    // PATCH /api/v1/users/profile  — update bio, headline, links, etc.
    updateProfile: builder.mutation({
      query: (body) => ({
        url: '/users/profile',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Profile', 'User'],
    }),

    // POST /api/v1/users/skills  — add a skill
    addSkill: builder.mutation({
      query: (body) => ({
        url: '/users/skills',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),

    // DELETE /api/v1/users/skills/:skillId
    removeSkill: builder.mutation({
      query: (skillId) => ({
        url: `/users/skills/${skillId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),

    // GET /api/v1/users/skills — list all skills for autocomplete
    getSkills: builder.query({
      query: (search = '') => `/users/skills?search=${encodeURIComponent(search)}`,
    }),
  }),
});

export const {
  useGetMeQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useAddSkillMutation,
  useRemoveSkillMutation,
  useGetSkillsQuery,
  useLazyGetSkillsQuery,
} = userApiSlice;
