import swaggerJsdoc from 'swagger-jsdoc';

export function loadApiDoc(server) {
  return swaggerJsdoc({
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'trackercolly-api-server',
        version: '1',
        description: 'trackercolly-api-server',
      },
      servers: [
        {
          url: server,
        },
      ],
    },
    apis: ['./src/**/*.js'],
  });
}
