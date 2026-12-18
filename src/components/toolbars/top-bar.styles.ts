import { css } from "lit";

export default css`
	:host {
		display: flex;
		flex-wrap: wrap;
		padding: var(--sl-spacing-x-small);
		gap: var(--sl-spacing-x-small);
	}

	sl-button-group,
	sl-tooltip,
	sl-button,
	.right {
		min-inline-size: 0;
		max-inline-size: 100%;
	}

	sl-button-group::part(base) {
		flex-wrap: wrap;
		row-gap: var(--sl-spacing-x-small);
	}

	sl-button {
		&::part(base) {
			min-block-size: 24px;
			white-space: normal;
		}

		&::part(label) {
			overflow-wrap: anywhere;
			line-height: 1.35;
			display: flex;
			align-items: center;
		}
	}

	.playback-rate-button {
		min-width: 48px;
	}

	sl-icon {
		display: inline-block;
		height: 1.5em;
		width: 1.5em;
	}

	.spacer {
		flex-grow: 1;
	}

	.right {
		display: flex;
		flex-wrap: wrap;
		gap: var(--sl-spacing-x-small);
		flex-grow: 1;
	}
`;
