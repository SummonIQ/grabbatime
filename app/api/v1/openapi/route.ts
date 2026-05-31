import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    openapi: '3.0.3',
    info: {
      title: 'GrabbaTime Public API',
      version: '1.0.0',
      description: 'Versioned public API surface for GrabbaTime (early access).',
    },
    paths: {
      '/api/v1/meeting-types': {
        get: {
          operationId: 'listMeetingTypes',
          summary: 'List meeting types',
          description: 'Returns all meeting types for the authenticated user.',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'OK',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/MeetingType' } },
                    },
                    required: ['data'],
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/api/v1/bookings': {
        get: {
          operationId: 'listBookings',
          summary: 'List bookings',
          description: 'Returns bookings with pagination. Optionally filter by status.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['confirmed', 'cancelled', 'pending'] }, description: 'Filter by booking status' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50, maximum: 100 }, description: 'Number of results (max 100)' },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 }, description: 'Pagination offset' },
          ],
          responses: {
            '200': {
              description: 'OK',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/Booking' } },
                      total: { type: 'integer' },
                      limit: { type: 'integer' },
                      offset: { type: 'integer' },
                    },
                    required: ['data', 'total', 'limit', 'offset'],
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/api/v1/bookings/{id}': {
        get: {
          operationId: 'getBooking',
          summary: 'Get a booking',
          description: 'Returns a single booking by ID.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Booking ID' },
          ],
          responses: {
            '200': {
              description: 'OK',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/Booking' } },
                    required: ['data'],
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { description: 'Booking not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
        patch: {
          operationId: 'updateBooking',
          summary: 'Cancel a booking',
          description: 'Currently only supports cancellation. Set status to "cancelled".',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Booking ID' },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { status: { type: 'string', enum: ['cancelled'] } },
                  required: ['status'],
                },
              },
            },
          },
          responses: {
            '200': {
              description: 'Booking updated',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/Booking' } },
                    required: ['data'],
                  },
                },
              },
            },
            '400': { description: 'Invalid request', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { description: 'Booking not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/api/v1/availability': {
        get: {
          operationId: 'getAvailability',
          summary: 'Get availability rules',
          description: 'Returns the authenticated user\'s availability timezone and rules.',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'OK',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/Availability' } },
                    required: ['data'],
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'API key created in Dashboard > Settings > Developer. Pass as: Authorization: Bearer <api-key>',
        },
      },
      responses: {
        Unauthorized: {
          description: 'Missing or invalid API key',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
        Forbidden: {
          description: 'API key lacks required scope',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
        RateLimited: {
          description: 'Rate limit exceeded. Check X-RateLimit-Limit, X-RateLimit-Remaining, and X-RateLimit-Reset headers.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: { error: { type: 'string' } },
          required: ['error'],
        },
        MeetingType: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            description: { type: ['string', 'null'] },
            duration: { type: 'integer', description: 'Duration in minutes' },
            color: { type: ['string', 'null'] },
            isActive: { type: 'boolean' },
            bufferBefore: { type: 'integer', description: 'Buffer before meeting in minutes' },
            bufferAfter: { type: 'integer', description: 'Buffer after meeting in minutes' },
            minNoticeMinutes: { type: 'integer' },
            maxBookingWindowDays: { type: ['integer', 'null'] },
            maxBookingsPerDay: { type: ['integer', 'null'] },
            maxBookingsPerWeek: { type: ['integer', 'null'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['id', 'name', 'slug', 'duration', 'isActive', 'createdAt', 'updatedAt'],
        },
        Booking: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            startTime: { type: 'string', format: 'date-time' },
            endTime: { type: 'string', format: 'date-time' },
            guestName: { type: 'string' },
            guestEmail: { type: 'string' },
            guestNotes: { type: ['string', 'null'] },
            status: { type: 'string', enum: ['confirmed', 'cancelled', 'pending'] },
            timezone: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            meetingType: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                slug: { type: 'string' },
                duration: { type: 'integer' },
              },
              required: ['id', 'name', 'slug', 'duration'],
            },
          },
          required: ['id', 'startTime', 'endTime', 'guestName', 'guestEmail', 'status', 'timezone', 'createdAt', 'updatedAt', 'meetingType'],
        },
        AvailabilityRule: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            dayOfWeek: { type: 'integer', minimum: 0, maximum: 6, description: '0=Sunday, 6=Saturday' },
            startTime: { type: 'string', description: 'HH:MM format' },
            endTime: { type: 'string', description: 'HH:MM format' },
          },
          required: ['id', 'dayOfWeek', 'startTime', 'endTime'],
        },
        Availability: {
          type: 'object',
          properties: {
            timezone: { type: 'string', description: 'IANA timezone identifier' },
            rules: { type: 'array', items: { $ref: '#/components/schemas/AvailabilityRule' } },
          },
          required: ['timezone', 'rules'],
        },
      },
    },
  });
}
