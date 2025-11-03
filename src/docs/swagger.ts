import swaggerJSDoc from "swagger-jsdoc";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pkg = require("../../package.json");

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: "3.0.3",
        info: {
            title: pkg.name,
            version: pkg.version,
            description: pkg.description,
        },
        servers: [
            { url: "/api", description: "Local API (relative)" }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            },
            schemas: {}
        }
    },
    apis: [
        "./src/controllers/*.ts",
        "./src/routes/*.ts",
        "./src/models/*.ts"
    ],
};

export const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;
