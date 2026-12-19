import type { IResourceFetchOptions } from "../../models/sdk/client/interfaces/IResourceFetchOptions"
import type { IPartialUserResponse } from "../../models/sdk/users/wire/interfaces/IPartialUserResponse"
import type { DMChannel } from "../channels/dm/DMChannel"
import type { UserManager } from "./UserManager"
import { BaseUser } from "./BaseUser"

/**
 * @summary Public scalar fields on Discord user responses.
 * @description Controls which fields can be copied into an account snapshot, including snapshots from the current-user endpoint.
 */
const PUBLIC_PROFILE_FIELDS = [
    "username",
    "discriminator",
    "global_name",
    "avatar",
    "bot",
    "system",
    "banner",
    "accent_color",
    "public_flags",
    "flags",
] as const satisfies readonly (keyof IPartialUserResponse)[]

/**
 * @summary Copies public profile data in Discord's wire format.
 * @description Retains supplied values, including null, and copies nested profile data without including account-scoped fields.
 * @param data - Input user wire payload.
 */
function copyUserResponse(data: IPartialUserResponse): IPartialUserResponse {
    const { avatar_decoration_data: decoration, collectibles, primary_guild: guild } = data
    const nameplate = collectibles?.nameplate
    return {
        id: data.id,
        ...Object.fromEntries(
            PUBLIC_PROFILE_FIELDS.flatMap((field) => (data[field] === undefined ? [] : [[field, data[field]]])),
        ),
        ...(decoration === undefined ? {} : { avatar_decoration_data: decoration === null ? null : { ...decoration } }),
        ...(collectibles === undefined
            ? {}
            : {
                  collectibles: collectibles && {
                      ...collectibles,
                      ...(nameplate == null ? {} : { nameplate: { ...nameplate } }),
                  },
              }),
        ...(guild === undefined ? {} : { primary_guild: guild === null ? null : { ...guild } }),
    }
}

/**
 * @summary A Discord account snapshot.
 * @description Exposes public user data supplied by a user route or embedded in another resource.
 * @example
 * ```ts
 * const user = await new UserManager(client).fetch(userId)
 * console.warn(user?.displayName)
 * ```
 */
class User extends BaseUser {
    /**
     * @summary Public profile wire data.
     * @description Contains the public fields included in this response using Discord's field names.
     */
    public readonly data: IPartialUserResponse

    /**
     * @summary Creates an account snapshot.
     * @description Associates the supplied profile with a manager for explicit account operations.
     * @param manager - User manager that performs REST requests.
     * @param data - Public user wire payload.
     */
    public constructor(
        private readonly manager: UserManager,
        data: IPartialUserResponse,
    ) {
        const profile = copyUserResponse(data)
        super(profile.id, profile)
        this.data = profile
    }

    /**
     * @summary Refreshes the account snapshot.
     * @description Fetches the account by ID and bypasses cached reads by default.
     * @param options - Cache and refresh overrides.
     */
    public refresh(options: IResourceFetchOptions = {}): Promise<User | null> {
        return this.manager.fetch(this.id, { force: true, ...options })
    }

    /**
     * @summary Opens a DM with the account.
     * @description Returns Discord's existing or newly created direct message channel.
     */
    public createDM(): Promise<DMChannel | null> {
        return this.manager.createDM(this.id)
    }

    /**
     * @summary Serializes the account snapshot.
     * @description Returns a copy of the public profile with Discord field names and original field presence.
     */
    public toJSON(): IPartialUserResponse {
        return copyUserResponse(this.data)
    }
}

export { User }
