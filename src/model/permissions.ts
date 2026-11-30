import algorithms from "./algorithms/index";
import type { PermissionsType } from "./types";

export const defaultAccess = (): PermissionsType => ({
	general: { play: true, playbackRate: true },
	edit: { enabled: true, addNode: true, addEdge: true, editNode: true, editEdge: true, delNode: true, delEdge: true },
	algorithm: { enabled: true, executable: algorithms.map((algorithm) => algorithm.id) },
	animation: { enabled: true, editStep: true, delStep: true },
});

/** The permissions with every group and key: what `value` leaves out takes its default. Other keys are kept. */
export const completeAccess = (value: unknown): PermissionsType => {
	const given = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
	const defaults = defaultAccess();
	const group = <K extends keyof PermissionsType>(key: K): PermissionsType[K] => {
		const part = given[key];
		return { ...defaults[key], ...(typeof part === "object" && part !== null ? part : {}) };
	};
	return { ...given, general: group("general"), edit: group("edit"), algorithm: group("algorithm"), animation: group("animation") };
};

/** The permissions with one entry of one group changed. */
export const withPermission = (access: PermissionsType, group: string, id: string, value: unknown): PermissionsType => ({
	...access,
	[group]: { ...access[group as keyof PermissionsType], [id]: value },
});
