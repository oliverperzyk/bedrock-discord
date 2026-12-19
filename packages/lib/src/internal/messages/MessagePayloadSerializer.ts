import { BaseComponent } from "../../sdk/builders/components/base/BaseComponent"
import { Poll } from "../../sdk/builders/message/polls/Poll"
import { MessageFlags } from "../../models/sdk/messages/base/enums/MessageFlags"
import type { IUploadFile } from "../../models/sdk/client/interfaces/IUploadFile"

/**
 * @summary Serializes Discord message payloads.
 * @description Validates and converts message inputs shared by channel, thread, and webhook requests.
 */
class MessagePayloadSerializer {
    /**
     * @summary Prevents instantiation.
     * @description Callers use the static methods for this stateless helper.
     */
    private constructor() {}

    /**
     * @summary Validates message component placement.
     * @description Rejects modal-only components and enforces the V2 flag for V2 layouts.
     * @param component - Serialized component object.
     * @param v2 - Whether the request enables Components V2, or undefined when an edit relies on existing flags.
     * @param parent - Component type that contains this component.
     */
    private static validateComponent(
        component: Readonly<Record<string, unknown>>,
        v2: boolean | undefined,
        parent?: number,
    ): void {
        const type = Number(component.type)
        const allowed =
            parent === 1
                ? [2, 3, 5, 6, 7, 8]
                : parent === 9
                  ? [2, 10, 11]
                  : parent === 17
                    ? [1, 9, 10, 12, 13, 14]
                    : [1, 9, 10, 12, 13, 14, 17]
        if (!allowed.includes(type)) throw new TypeError("Component is invalid in this message position.")
        if (type >= 9 && v2 === false) throw new TypeError("This component requires the Components V2 flag.")
        if (Array.isArray(component.components)) {
            for (const child of component.components) this.validateComponent(child, v2, type)
        }
        if (type === 9 && component.accessory && typeof component.accessory === "object") {
            this.validateComponent(component.accessory as Record<string, unknown>, v2, type)
        }
    }

    /**
     * @summary Serializes message fields.
     * @description Applies the selected endpoint contract while preserving omissions, nulls and clear operations.
     * @param input - Builder-friendly or legacy wire input.
     * @param endpoint - Discord payload family.
     * @param files - Files supplied for this request.
     */
    public static serialize(
        input: Readonly<Record<string, unknown>>,
        endpoint: "send" | "edit" | "starter" | "execute" | "webhookEdit",
        files: readonly IUploadFile[] = [],
    ): Record<string, unknown> {
        const editing = endpoint === "edit" || endpoint === "webhookEdit"
        const aliases: Record<string, string> = {
            allowedMentions: "allowed_mentions",
            stickerIds: "sticker_ids",
            enforceNonce: "enforce_nonce",
            avatarUrl: "avatar_url",
            threadName: "thread_name",
            appliedTags: "applied_tags",
        }
        const fields = ["content", "embeds", "components", "flags", "allowed_mentions", "attachments"]
        if (endpoint !== "starter") fields.push("poll")
        if (endpoint === "send" || endpoint === "edit" || endpoint === "starter") fields.push("sticker_ids")
        if (endpoint === "send") fields.push("tts", "nonce", "enforce_nonce", "message_reference")
        if (endpoint === "execute") fields.push("tts", "username", "avatar_url", "thread_name", "applied_tags")
        const body: Record<string, unknown> = {}
        for (const [key, value] of Object.entries(input)) {
            const field = aliases[key] ?? key
            if (!fields.includes(field) || value === undefined) continue
            if (Object.hasOwn(body, field)) throw new TypeError(`Duplicate message field: ${field}`)
            body[field] = value
        }
        if (body.allowed_mentions && typeof body.allowed_mentions === "object") {
            const { repliedUser, ...mentions } = body.allowed_mentions as Record<string, unknown>
            if (Array.isArray(mentions.parse)) {
                for (const field of ["users", "roles"]) {
                    if (mentions.parse.includes(field) && mentions[field] !== undefined) {
                        throw new TypeError("Mention parsing and explicit IDs cannot be combined for the same kind.")
                    }
                }
            }
            body.allowed_mentions = repliedUser === undefined ? mentions : { ...mentions, replied_user: repliedUser }
        }
        const flags = typeof body.flags === "number" ? body.flags : 0
        const v2 = (flags & MessageFlags.IsComponentsV2) !== 0
        if (Array.isArray(body.components)) {
            body.components = body.components.map((component: BaseComponent | Readonly<Record<string, unknown>>) => {
                const json = component instanceof BaseComponent ? component.toJSON() : component
                this.validateComponent(json, editing && body.flags == null ? undefined : v2)
                return json
            })
        }
        if (body.poll instanceof Poll) body.poll = body.poll.toJSON()
        if (v2) {
            if (endpoint === "execute" && files.length > 0)
                throw new TypeError("Webhook V2 execution does not accept file parts.")
            for (const field of ["content", "embeds", "sticker_ids", "poll"]) {
                const value = body[field]
                if (value === undefined) continue
                const empty =
                    endpoint === "webhookEdit" || field === "content" || field === "poll"
                        ? value === null
                        : Array.isArray(value) && value.length === 0
                if (!editing || !empty) throw new TypeError(`Components V2 is incompatible with ${field}.`)
            }
        }
        if (files.length > 0) {
            if (editing && !Array.isArray(body.attachments)) {
                throw new TypeError("Specify the retained attachments when uploading files on edit.")
            }
            const attachments = Array.isArray(body.attachments) ? body.attachments : []
            const indexes = files.map((file, id) => ({ id, filename: file.filename }))
            body.attachments = [
                ...attachments,
                ...indexes.filter(({ id }) => !attachments.some((attachment) => String(attachment.id) === String(id))),
            ]
        }
        return body
    }
}

export { MessagePayloadSerializer }
