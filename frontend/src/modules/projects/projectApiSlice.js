import { apiSlice } from '../../store/apiSlice';

export const projectApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/projects?search=&limit=&skip=
    getProjects: builder.query({
      query: (params = {}) => ({ url: '/projects', params }),
      providesTags: ['Project'],
    }),

    // GET /api/v1/projects/:id
    getProjectById: builder.query({
      query: (id) => `/projects/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Project', id }],
    }),

    // GET /api/v1/projects/:id/detail
    getProjectDetail: builder.query({
      query: (id) => `/projects/${id}/detail`,
      providesTags: (_r, _e, id) => [{ type: 'Project', id }],
    }),

    // POST /api/v1/projects  — Premium required
    createProject: builder.mutation({
      query: (body) => ({ url: '/projects', method: 'POST', body }),
      invalidatesTags: ['Project'],
    }),

    // POST /api/v1/projects/:id/join
    joinProject: builder.mutation({
      query: ({ projectId, message }) => ({
        url: `/projects/${projectId}/join`,
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Project', id: projectId }],
    }),

    // POST /api/v1/projects/:projectId/members
    addMember: builder.mutation({
      query: ({ projectId, ...body }) => ({
        url: `/projects/${projectId}/members`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Project', id: projectId }],
    }),

    // POST /api/v1/interactions/projects/:projectId/like
    toggleProjectLike: builder.mutation({
      query: (projectId) => ({
        url: `/interactions/projects/${projectId}/like`,
        method: 'POST',
      }),
      invalidatesTags: ['Project'],
    }),

    // POST /api/v1/interactions/projects/:projectId/comment
    commentOnProject: builder.mutation({
      query: ({ projectId, content }) => ({
        url: `/interactions/projects/${projectId}/comment`,
        method: 'POST',
        body: { content },
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Project', id: projectId }],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useGetProjectDetailQuery,
  useCreateProjectMutation,
  useJoinProjectMutation,
  useAddMemberMutation,
  useToggleProjectLikeMutation,
  useCommentOnProjectMutation,
} = projectApiSlice;
