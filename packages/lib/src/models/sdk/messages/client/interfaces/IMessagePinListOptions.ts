/**
 * @summary MessagePinList options.
 * @description Uses the last pin timestamp to request older pins.
 */
interface IMessagePinListOptions {
    readonly before?: string
    readonly limit?: number
}

export type { IMessagePinListOptions }
