import { NodeEnvironment } from "@/oliverperzyk/lib/models/globals/environment/NodeEnvironment"

/**
 * @summary Parses environment settings for the docs app.
 * @description Validates raw values before exposing them through EnvironmentVariables.
 */
class EnvironmentVariablesDataManager {
    /**
     * @summary Prevents instantiation and inheritance.
     * @description The parsers have no instance state.
     */
    private constructor() {}

    /**
     * @summary Parses the application port.
     * @description Defaults to 3000 when the setting is empty or missing.
     * @param value - The raw APP_PORT setting.
     * @returns The application port.
     * @throws If the port falls outside the range from 1 to 65535 or is not an integer.
     */
    public static getPort(value: string | undefined): number {
        if (!value) return 3000

        const port = Number(value)
        if (!/^[0-9]{1,5}$/.test(value) || port < 1 || port > 65535) {
            throw new Error("APP_PORT must be an integer from 1 to 65535.")
        }

        return port
    }

    /**
     * @summary Parses the Node.js environment.
     * @description Normalizes the casing and trims surrounding whitespace.
     * @param value - The raw NODE_ENV setting.
     * @returns The recognized Node.js environment.
     * @throws If the environment is missing or unsupported.
     */
    public static getNodeEnvironment(value: string | undefined): NodeEnvironment {
        switch (value?.toLowerCase().trim()) {
            case NodeEnvironment.DEVELOPMENT:
                return NodeEnvironment.DEVELOPMENT
            case NodeEnvironment.PRODUCTION:
                return NodeEnvironment.PRODUCTION
            case NodeEnvironment.TEST:
                return NodeEnvironment.TEST
            default:
                throw new Error("NODE_ENV must be development, production, or test.")
        }
    }

    /**
     * @summary Parses an optional public URL.
     * @description Blank settings are treated as absent.
     * @param variableName - The environment variable name used in validation errors.
     * @param value - The raw environment setting.
     * @returns The parsed HTTP or HTTPS URL, or undefined when blank.
     * @throws If a configured value is not an absolute HTTP or HTTPS URL.
     */
    public static getOptionalUrl(variableName: string, value: string | undefined): URL | undefined {
        const endpoint = value?.trim()
        if (!endpoint) return undefined

        const url = URL.canParse(endpoint) ? new URL(endpoint) : undefined
        if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
            throw new Error(`${variableName} must be an absolute HTTP or HTTPS URL.`)
        }

        return url
    }
}

export { EnvironmentVariablesDataManager }
