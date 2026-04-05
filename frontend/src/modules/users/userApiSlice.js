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

    // === EDUCATION ===
    getEducation: builder.query({
      query: () => '/users/education',
      providesTags: ['Education'],
    }),
    addEducation: builder.mutation({
      query: (body) => ({
        url: '/users/education',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Education', 'User'],
    }),
    updateEducation: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/education/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Education', 'User'],
    }),
    deleteEducation: builder.mutation({
      query: (id) => ({
        url: `/users/education/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Education', 'User'],
    }),

    // === EXPERIENCE ===
    getExperience: builder.query({
      query: () => '/users/experience',
      providesTags: ['Experience'],
    }),
    addExperience: builder.mutation({
      query: (body) => ({
        url: '/users/experience',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Experience', 'User'],
    }),
    updateExperience: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/experience/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Experience', 'User'],
    }),
    deleteExperience: builder.mutation({
      query: (id) => ({
        url: `/users/experience/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Experience', 'User'],
    }),

    // === CERTIFICATES ===
    getCertificates: builder.query({
      query: () => '/users/certificates',
      providesTags: ['Certificates'],
    }),
    addCertificate: builder.mutation({
      query: (body) => ({
        url: '/users/certificates',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Certificates', 'User'],
    }),
    updateCertificate: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/certificates/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Certificates', 'User'],
    }),
    deleteCertificate: builder.mutation({
      query: (id) => ({
        url: `/users/certificates/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Certificates', 'User'],
    }),

    // === LANGUAGES ===
    getLanguages: builder.query({
      query: () => '/users/languages',
      providesTags: ['Languages'],
    }),
    getAllLanguages: builder.query({
      query: () => '/users/languages/all',
    }),
    addLanguage: builder.mutation({
      query: (body) => ({
        url: '/users/languages',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Languages', 'User'],
    }),
    updateLanguage: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/languages/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Languages', 'User'],
    }),
    deleteLanguage: builder.mutation({
      query: (id) => ({
        url: `/users/languages/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Languages', 'User'],
    }),

    // === SOFT SKILLS ===
    getSoftSkills: builder.query({
      query: () => '/users/soft-skills',
      providesTags: ['SoftSkills'],
    }),
    addSoftSkill: builder.mutation({
      query: (body) => ({
        url: '/users/soft-skills',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SoftSkills', 'User'],
    }),
    deleteSoftSkill: builder.mutation({
      query: (id) => ({
        url: `/users/soft-skills/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SoftSkills', 'User'],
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
  // Education
  useGetEducationQuery,
  useAddEducationMutation,
  useUpdateEducationMutation,
  useDeleteEducationMutation,
  // Experience
  useGetExperienceQuery,
  useAddExperienceMutation,
  useUpdateExperienceMutation,
  useDeleteExperienceMutation,
  // Certificates
  useGetCertificatesQuery,
  useAddCertificateMutation,
  useUpdateCertificateMutation,
  useDeleteCertificateMutation,
  // Languages
  useGetLanguagesQuery,
  useGetAllLanguagesQuery,
  useAddLanguageMutation,
  useUpdateLanguageMutation,
  useDeleteLanguageMutation,
  // Soft Skills
  useGetSoftSkillsQuery,
  useAddSoftSkillMutation,
  useDeleteSoftSkillMutation,
} = userApiSlice;
