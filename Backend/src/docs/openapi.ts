/** OpenAPI 3 spec served by Swagger UI (/api-docs) and as JSON (/api-docs.json). */
export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Event Ticket Booking System API',
    version: '1.0.0',
    description:
      'REST API for event management, authentication, ticket booking, and booking cancellation.',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Local development' }],
  tags: [{ name: 'Health' }, { name: 'Auth' }, { name: 'Events' }, { name: 'Bookings' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'Validation failed' },
              details: {},
            },
            required: ['code', 'message'],
          },
        },
        required: ['success', 'error'],
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['USER', 'ADMIN'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: {
            type: 'object',
            properties: {
              token: { type: 'string' },
              user: { $ref: '#/components/schemas/User' },
            },
          },
        },
      },
      Event: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          eventCode: { type: 'string', example: 'EVT-2026-001' },
          name: { type: 'string' },
          venue: { type: 'string' },
          category: { type: 'string', example: 'concert' },
          eventDateTime: { type: 'string', format: 'date-time' },
          ticketPrice: { type: 'number', example: 1500.0 },
          totalSeats: { type: 'integer', example: 500 },
          availableSeats: { type: 'integer', example: 500 },
          isDeleted: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Booking: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          eventId: { type: 'string', format: 'uuid' },
          tickets: { type: 'integer', example: 2 },
          totalPrice: { type: 'number', example: 3000.0 },
          status: { type: 'string', enum: ['CONFIRMED', 'CANCELLED'] },
          bookedAt: { type: 'string', format: 'date-time' },
          cancelledAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: { '200': { description: 'Service is healthy' } },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Jane Doe' },
                  email: { type: 'string', format: 'email', example: 'jane@example.com' },
                  password: { type: 'string', minLength: 8, example: 'StrongPass123!' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'User registered',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } },
            },
          },
          '409': {
            description: 'Duplicate email',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '422': { description: 'Validation error' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'jane@example.com' },
                  password: { type: 'string', example: 'StrongPass123!' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } },
            },
          },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Current user' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/auth/admin-check': {
      get: {
        tags: ['Auth'],
        summary: 'Admin RBAC check endpoint',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Admin access ok' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Forbidden' },
        },
      },
    },
    '/api/auth/google': {
      get: {
        tags: ['Auth'],
        summary: 'Start Google OAuth flow (redirect)',
        responses: { '302': { description: 'Redirect to Google consent screen' } },
      },
    },
    '/api/auth/google/callback': {
      get: {
        tags: ['Auth'],
        summary: 'Google OAuth callback',
        parameters: [
          { name: 'code', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'state', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'OAuth login success' },
          '401': { description: 'OAuth failed/invalid state' },
        },
      },
    },
    '/api/events': {
      post: {
        tags: ['Events'],
        summary: 'Create event (Admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: [
                  'eventCode',
                  'name',
                  'venue',
                  'category',
                  'eventDateTime',
                  'ticketPrice',
                  'availableSeats',
                ],
                properties: {
                  eventCode: { type: 'string', example: 'EVT-2026-001' },
                  name: { type: 'string', example: 'Rock Concert' },
                  venue: { type: 'string', example: 'City Arena' },
                  category: { type: 'string', example: 'concert' },
                  eventDateTime: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-12-31T19:00:00Z',
                  },
                  ticketPrice: { type: 'number', example: 1500.0 },
                  availableSeats: { type: 'integer', example: 500 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Event created' },
          '403': { description: 'Forbidden' },
          '409': { description: 'Duplicate event code' },
          '422': { description: 'Validation error' },
        },
      },
      get: {
        tags: ['Events'],
        summary: 'List upcoming events',
        responses: { '200': { description: 'List of upcoming events' } },
      },
    },
    '/api/events/search': {
      get: {
        tags: ['Events'],
        summary: 'Search events',
        parameters: [
          { name: 'name', in: 'query', schema: { type: 'string' } },
          { name: 'venue', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'dateFrom', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'dateTo', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
        ],
        responses: {
          '200': { description: 'Matching events' },
          '422': { description: 'Invalid query' },
        },
      },
    },
    '/api/events/{id}': {
      get: {
        tags: ['Events'],
        summary: 'Get event by ID',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: { '200': { description: 'Event found' }, '404': { description: 'Not found' } },
      },
      put: {
        tags: ['Events'],
        summary: 'Update event (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', description: 'Any subset of event fields' },
            },
          },
        },
        responses: {
          '200': { description: 'Event updated' },
          '403': { description: 'Forbidden' },
          '404': { description: 'Not found' },
          '409': { description: 'Duplicate event code' },
        },
      },
      delete: {
        tags: ['Events'],
        summary: 'Delete event (Admin only, soft delete)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Event deleted/archived' },
          '403': { description: 'Forbidden' },
          '404': { description: 'Not found' },
        },
      },
    },
    '/api/events/{id}/book': {
      post: {
        tags: ['Bookings'],
        summary: 'Book tickets for an event',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Event ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['tickets'],
                properties: { tickets: { type: 'integer', minimum: 1, example: 2 } },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Booking confirmed' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Event not found' },
          '409': { description: 'Insufficient seats / not bookable' },
          '422': { description: 'Validation error' },
        },
      },
    },
    '/api/events/{id}/add-seats': {
      post: {
        tags: ['Bookings'],
        summary: 'Add seats to event (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Event ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['seats'],
                properties: { seats: { type: 'integer', minimum: 1, example: 50 } },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Seats added' },
          '403': { description: 'Forbidden' },
          '404': { description: 'Event not found' },
        },
      },
    },
    '/api/bookings/me': {
      get: {
        tags: ['Bookings'],
        summary: 'Get current user bookings',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'User bookings' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/bookings/{id}/cancel': {
      post: {
        tags: ['Bookings'],
        summary: 'Cancel a booking (owner only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Booking ID',
          },
        ],
        responses: {
          '200': { description: 'Booking cancelled' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Forbidden (not owner)' },
          '404': { description: 'Booking not found' },
          '409': { description: 'Already cancelled / event started' },
        },
      },
    },
  },
} as const;
