/**
 * @summary SDK user resources.
 * @description Public user snapshots, bot account operations, and Discord user payloads.
 */
export { User } from "./User"
export { UserManager } from "./UserManager"

export { UserFlags } from "../../models/sdk/users/base/enums/UserFlags"
export { UserNameplatePalette } from "../../models/sdk/users/base/enums/UserNameplatePalette"
export type { IUserAvatarDecorationData } from "../../models/sdk/users/base/interfaces/IUserAvatarDecorationData"
export type { IUserCollectibles } from "../../models/sdk/users/base/interfaces/IUserCollectibles"
export type { IUserNameplate } from "../../models/sdk/users/base/interfaces/IUserNameplate"
export type { IUserPrimaryGuild } from "../../models/sdk/users/base/interfaces/IUserPrimaryGuild"

export type { IPartialUserResponse } from "../../models/sdk/users/wire/interfaces/IPartialUserResponse"
export type { IUserResponse } from "../../models/sdk/users/wire/interfaces/IUserResponse"

export type { ICurrentUserEditOptions } from "../../models/sdk/users/client/interfaces/ICurrentUserEditOptions"
export type { ICurrentUserGuild } from "../../models/sdk/users/client/interfaces/ICurrentUserGuild"
export type { ICurrentUserGuildListOptions } from "../../models/sdk/users/client/interfaces/ICurrentUserGuildListOptions"
