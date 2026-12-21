import type { NodeEnvironment } from "@/oliverperzyk/lib/models/globals/environment/NodeEnvironment"
import { EnvironmentVariablesDataManager } from "./managers/security/EnvironmentVariablesDataManager"

/**
 * @summary Provides typed environment settings for the docs app.
 * @description Reads and validates the settings when this module is loaded.
 */
class EnvironmentVariables {
    /**
     * @summary Prevents instantiation and inheritance.
     * @description All environment settings are exposed as static fields.
     */
    private constructor() {}

    /**
     * @summary The application port.
     * @description Defaults to 3000 when APP_PORT is empty or missing.
     */
    public static readonly APP_PORT: number = EnvironmentVariablesDataManager.getPort(process.env.APP_PORT)

    /**
     * @summary The Node.js environment.
     * @description Accepts development, production, or test.
     */
    public static readonly NODE_ENV: NodeEnvironment = EnvironmentVariablesDataManager.getNodeEnvironment(
        process.env.NODE_ENV,
    )

    /**
     * @summary The public docs website URL.
     * @description An empty value leaves the website URL undefined.
     */
    public static readonly NEXT_PUBLIC_WEBSITE_ENDPOINT_URL: URL | undefined =
        EnvironmentVariablesDataManager.getOptionalUrl(
            "NEXT_PUBLIC_WEBSITE_ENDPOINT_URL",
            process.env.NEXT_PUBLIC_WEBSITE_ENDPOINT_URL,
        )

    /**
     * @summary The public repository URL.
     * @description An empty value leaves the repository URL undefined.
     */
    public static readonly NEXT_PUBLIC_REPOSITORY_ENDPOINT_URL: URL | undefined =
        EnvironmentVariablesDataManager.getOptionalUrl(
            "NEXT_PUBLIC_REPOSITORY_ENDPOINT_URL",
            process.env.NEXT_PUBLIC_REPOSITORY_ENDPOINT_URL,
        )
}

export { EnvironmentVariables }
