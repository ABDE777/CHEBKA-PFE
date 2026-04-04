import { apiSlice } from '../../store/apiSlice';

export const academicApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/academic/universities - List all universities
    getUniversities: builder.query({
      query: () => '/academic/universities',
      providesTags: ['University'],
    }),

    // GET /api/v1/academic/universities/:universityId/faculties - Get faculties
    getFaculties: builder.query({
      query: (universityId) => `/academic/universities/${universityId}/faculties`,
      providesTags: (result, error, universityId) => [{ type: 'Faculty', universityId }],
    }),

    // GET /api/v1/academic/faculties/:facultyId/specialties - Get specialties
    getSpecialties: builder.query({
      query: (facultyId) => `/academic/faculties/${facultyId}/specialties`,
      providesTags: (result, error, facultyId) => [{ type: 'Specialty', facultyId }],
    }),
  }),
});

export const {
  useGetUniversitiesQuery,
  useGetFacultiesQuery,
  useGetSpecialtiesQuery,
} = academicApiSlice;
