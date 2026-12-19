import type { DMChannel } from "../../../../../sdk/channels/dm/DMChannel"
import type { User } from "../../../../../sdk/users/User"
import type { IResourceFetchOptions } from "../../../client/interfaces/IResourceFetchOptions"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary REST operations used by a user snapshot.
 * @description Describes the account operations delegated by a loaded user.
 */
interface IUserSnapshotOperations {
    /**
     * @summary Fetches a user.
     * @description Loads the account profile for the supplied snowflake.
     * @param id - Discord user snowflake.
     * @param options - Cache and refresh controls.
     */
    fetch(id: Snowflake, options?: IResourceFetchOptions): Promise<User | null>

    /**
     * @summary Opens a DM.
     * @description Resolves the private channel for the supplied recipient.
     * @param userId - Recipient snowflake.
     */
    createDM(userId: Snowflake): Promise<DMChannel | null>
}

export type { IUserSnapshotOperations }
