/**
 * @summary Current bot profile edits.
 * @description Omit a field to retain its current value.
 */
interface ICurrentUserEditOptions {
    /**
     * @summary Bot username.
     * @description Discord enforces its account naming rules.
     */
    readonly username?: string

    /**
     * @summary New avatar.
     * @description Accepts a Discord image data URI or null to clear the avatar.
     */
    readonly avatar?: string | null

    /**
     * @summary New banner.
     * @description Accepts a Discord image data URI or null to clear the banner.
     */
    readonly banner?: string | null
}

export type { ICurrentUserEditOptions }
