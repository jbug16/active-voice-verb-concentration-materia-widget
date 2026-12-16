export default function Timer({ time }: { time: number }) {
	const minutes = Math.floor(time / 60)
	const seconds = String(time % 60).padStart(2, '0')

	return (
		<div className="timer" role="timer" aria-label="Elapsed round time" aria-live="off">
			<span className="material-symbols-outlined timer-icon" aria-hidden="true">timer</span>
			<p aria-hidden="true">{minutes}:{seconds}</p>
			<span className="visually-hidden">{minutes} minutes, {time % 60} seconds</span>
		</div>
	)
}
