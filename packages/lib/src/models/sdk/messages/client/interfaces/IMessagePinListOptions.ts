/**
 * @summary MessagePinList options.
 * @description Uses the last pin timestamp to request older pins.
 */
interface IMessagePinListOptions {
    /**
     * @summary Backward cursor.
     * @description Selects entries older than the supplied cursor.
     */
    readonly before?: string
    /**
     * @summary Page size.
     * @description Caps the results returned in a single request.
     */
    readonly limit?: number
}

export type { IMessagePinListOptions }
