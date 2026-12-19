/**
 * @summary AutoModerationActionType.
 * @description Discord action discriminators and the effects they select.
 */
enum AutoModerationActionType {
    /**
     * @summary Block a message.
     * @description Prevents posting and can display an explanation to the author.
     */
    BlockMessage = 1,

    /**
     * @summary Send an alert.
     * @description Posts rule execution details to the configured alert channel.
     */
    SendAlertMessage = 2,

    /**
     * @summary Time out a member.
     * @description Applies a Discord timeout for the configured duration.
     */
    Timeout = 3,

    /**
     * @summary Block member interaction.
     * @description Restricts the member's text, voice, and other interactions.
     */
    BlockMemberInteraction = 4,
}

export { AutoModerationActionType }
