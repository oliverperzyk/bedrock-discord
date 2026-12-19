# Repository Guidelines

## Project Structure

Bedrock Discord is a monorepo for integrating Discord with Minecraft Bedrock add-ons. The root contains shared tooling and CI workflows. See the relevant component guide for local conventions.

| Component             | Purpose                               | Guide                                            |
| --------------------- | ------------------------------------- | ------------------------------------------------ |
| Library               | TypeScript SDK for Bedrock add-ons    | [packages/lib/AGENTS.md](packages/lib/AGENTS.md) |
| Documentation website | Project documentation and examples    | [apps/docs/AGENTS.md](apps/docs/AGENTS.md)       |
| World API             | Service supporting world integrations | [apps/api/AGENTS.md](apps/api/AGENTS.md)         |

## Development Commands

Use Bun 1.3 or newer. Run `bun install --frozen-lockfile` at the repository root for tooling and in each component you plan to work on for its dependencies.

- `bun run dev` runs the API entry point or starts the Next.js development server from the corresponding app directory.
- `bun run build` bundles the API or library, or builds the documentation site, from the corresponding component directory.
- `bun run format:check` and `bun run lint` check formatting and lint rules. Run both at the root and in affected components because the root checks exclude `apps/` and `packages/`.

## Coding Style

Follow Oxfmt and Oxlint. Use four spaces, double quotes, trailing commas where supported, and omit semicolons in TypeScript. Match nearby naming conventions, such as `DiscordRestClient.ts` for classes, `IRequestResponse.ts` for interfaces, and `page.tsx` for Next.js routes.

- Explicitly declare the accessibility of TypeScript class members, including constructors, with `public`, `protected`, or `private`.
- For a static-only class, use a `private` constructor when the class is intended to be neither instantiated nor extended. Use a `protected` constructor when subclasses should be able to call it but direct instantiation should be prevented.

## JSDoc documentation

Document new and changed TypeScript symbols with JSDoc. Match the style of nearby code.

- Include both `@summary` and `@description`. Use the description to add context about the symbol's role, behavior, or constraints beyond the summary.
- Document every parameter with a named `@param` tag and a description, including optional and defaulted parameters.
- Include an `@example` showing basic usage for classes intended for consumers of a component's public API.
- Internal classes and modules can omit examples. Internal code supports a component's implementation and is intended for use within that component. A component may keep it in `src/internal/` or identify it through its public entry points and local guide.

## Testing

Add tests only when the user explicitly asks for them. Run existing checks and tests when they help verify the change. From the affected component, run `bun run test:init` when you need to initialize the test environment, then `bun run test`. Bun discovers tests in `tests/` and preloads `tests/TestEnvironment.ts`.

## Commits and Pull Requests

- Use Conventional Commits in the form `type(scope): subject`. Omit the scope when no component or concern fits. Use an imperative subject and name the behavior that changed.
- Choose a type that reflects the change, such as `feat`, `fix`, `docs`, `refactor`, `chore`, or `ci`. Use a scope such as `api`, `docs`, `lib`, `docker`, or `release` when it aids triage.
- Examples include `fix(api): reject unsupported content types` and `ci(release): group notes by component`. Mark breaking changes with `!` and explain the migration in a `BREAKING CHANGE:` footer.
- Use one class per commit. Include only that class and its associated models, types, and exports. Split changes that touch multiple classes into separate commits even when they serve the same feature. Commit independent changes that have no owning class separately.
- Lefthook validates messages through Commitlint, and the release notes use commit subjects and changed paths.
- Follow `.github/PULL_REQUEST_TEMPLATE.md`. Explain what changed and why, link related issues, and report validation results. Include the Minecraft Bedrock version and setup for in-game changes and document compatibility or deployment steps when applicable.

## Deployment and Releases

- `.github/workflows/DeployApplications.yaml` runs on version tags and manual dispatch. It builds each app from its own Docker context, publishes `docs` and `api` images to GHCR with the `latest` and commit SHA tags, then deploys the SHA-tagged images to the VPS over SSH.
- Keep Dockerfiles and Compose settings compatible with `.github/scripts/DeploymentScript.sh`, which pulls and starts the services from the VPS deployment directory. Keep deployment credentials in GitHub secrets.
- In `.github/workflows/PublishLibrary.yaml`, `publish-release-notes` runs on tags after the library publishes successfully to npm. `.github/scripts/GenerateReleaseNotes.sh` groups commits since the previous release tag as Package (`packages/lib`), Website (`apps/docs` and `apps/web`), and World API (`apps/api`), in that order. Existing GitHub releases are preserved.
