import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1365),
  app: {
    keys: env.array('APP_KEYS')!,
  },
  // Strapi MCP server (Strapi 5.47+), served at /mcp over Streamable HTTP.
  // Clients authenticate with an Admin token: Authorization: Bearer <token>.
  // https://docs.strapi.io/cms/features/strapi-mcp-server
  mcp: {
    enabled: env.bool('MCP_ENABLED', false),
  },
  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
});

export default config;
