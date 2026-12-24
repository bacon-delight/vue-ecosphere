/** A file's size and type, as the file components read them. Not exported from the package. */

export function fileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Whether a file matches a native `accept` list; everything matches without one. */
export function accepts(file: File, accept?: string): boolean {
	if (!accept) return true;
	const name = file.name.toLowerCase();
	return accept
		.split(",")
		.map((s) => s.trim().toLowerCase())
		.filter(Boolean)
		.some((a) =>
			a.startsWith(".") ? name.endsWith(a) : a.endsWith("/*") ? file.type.startsWith(a.slice(0, -1)) : file.type === a,
		);
}
