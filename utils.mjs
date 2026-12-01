/**
 * Führt Aufgaben in Batches aus.
 *
 * WICHTIG: `tasks` sollte Funktionen enthalten, die ein Promise zurückgeben
 * (z. B. `() => fetchDetail(...)`). Nur dann startet jede Aufgabe erst, wenn
 * ihr Batch an der Reihe ist, und es laufen höchstens `batchSize` Aufgaben
 * gleichzeitig. Bereits erzeugte Promises laufen dagegen sofort alle parallel;
 * sie werden aus Kompatibilitätsgründen weiterhin akzeptiert.
 */
async function batchPromises(tasks, batchSize = 5, delayMs = 100) {
	const results = [];
	for (let i = 0; i < tasks.length; i += batchSize) {
		const batch = tasks.slice(i, i + batchSize);
		const batchResults = await Promise.all(
			batch.map((task) => (typeof task === "function" ? task() : task)),
		);
		results.push(...batchResults);

		// Kurze Pause zwischen Batches
		if (i + batchSize < tasks.length) {
			await new Promise((resolve) => setTimeout(resolve, delayMs));
		}
	}
	return results;
}


export {
	batchPromises,
};
