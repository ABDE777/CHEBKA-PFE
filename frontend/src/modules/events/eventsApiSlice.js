import { apiSlice } from '../../store/apiSlice';

export const eventsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/events - List public events
    getEvents: builder.query({
      query: (params = {}) => ({
        url: '/events',
        params,
      }),
      providesTags: ['Event'],
    }),

    // GET /api/v1/events/:id - Get event details
    getEventById: builder.query({
      query: (id) => `/events/${id}`,
      providesTags: (result, error, id) => [{ type: 'Event', id }],
    }),

    // POST /api/v1/events - Create event
    createEvent: builder.mutation({
      query: (body) => ({
        url: '/events',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Event'],
    }),

    // POST /api/v1/events/:id/register - Register for event
    registerForEvent: builder.mutation({
      query: (eventId) => ({
        url: `/events/${eventId}/register`,
        method: 'POST',
      }),
      invalidatesTags: ['Event', 'MyRegistrations'],
    }),

    // GET /api/v1/events/registrations/me - Get my event registrations
    getMyRegistrations: builder.query({
      query: () => '/events/registrations/me',
      providesTags: ['MyRegistrations'],
    }),

    // POST /api/v1/events/requests - Submit event creation request
    submitEventRequest: builder.mutation({
      query: (body) => ({
        url: '/events/requests',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['EventRequests'],
    }),

    // GET /api/v1/events/requests/me - Get my event creation requests
    getMyEventRequests: builder.query({
      query: () => '/events/requests/me',
      providesTags: ['EventRequests'],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetEventByIdQuery,
  useCreateEventMutation,
  useRegisterForEventMutation,
  useGetMyRegistrationsQuery,
  useSubmitEventRequestMutation,
  useGetMyEventRequestsQuery,
} = eventsApiSlice;
