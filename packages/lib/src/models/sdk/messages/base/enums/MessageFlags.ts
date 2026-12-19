/**
 * @summary Writable message flags.
 * @description Defines Discord flags used when sending or editing messages.
 */
enum MessageFlags {
    SuppressEmbeds = 1 << 2,
    SuppressNotifications = 1 << 12,
    IsComponentsV2 = 1 << 15,
}

export { MessageFlags }
