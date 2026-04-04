import { apiSlice } from '../../store/apiSlice';

export const documentApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/documents/me
    getMyDocuments: builder.query({
      query: () => '/documents/me',
      providesTags: ['Document'],
    }),

    // POST /api/v1/documents/upload
    uploadDocument: builder.mutation({
      query: (formData) => ({
        url: '/documents/upload',
        method: 'POST',
        // Note: fetchBaseQuery automatically removes the default JSON headers when body is FormData
        body: formData,
      }),
      invalidatesTags: ['Document'],
    }),

    // POST /api/v1/documents/:id/ocr
    runOcrProcess: builder.mutation({
      query: (documentId) => ({
        url: `/documents/${documentId}/ocr`,
        method: 'POST',
      }),
      // We invalidate the document query so it re-fetches the updated OCR status
      invalidatesTags: ['Document'],
    }),

    // GET /api/v1/documents/generate-cv (Returns binary blob)
    generateCv: builder.mutation({
      query: () => ({
        url: '/documents/generate-cv',
        method: 'GET',
        responseHandler: (response) => response.ok ? response.blob() : response.json(),
      }),
    }),
  }),
});

export const {
  useGetMyDocumentsQuery,
  useUploadDocumentMutation,
  useRunOcrProcessMutation,
  useGenerateCvMutation,
} = documentApiSlice;
