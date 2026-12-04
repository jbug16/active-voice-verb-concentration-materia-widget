interface RoundBarProps {
	rounds: number
	currentRound: number
	roundComplete?: boolean
}

export default function RoundBar({ rounds, currentRound, roundComplete = false }: RoundBarProps) {
	return (
		<ol className="round-bar" aria-label="Round progress">
			{Array.from({ length: rounds }, (_, i) => {
				const round = i + 1
				const isActive = round === currentRound && !roundComplete
				const isComplete = round < currentRound || (round === currentRound && roundComplete)

				return (
					<li
						className={`round ${isActive ? 'active' : isComplete ? 'complete' : 'inactive'}`}
						aria-current={isActive ? 'step' : undefined}
						key={round}
					>
						<span aria-hidden="true">{round}</span>
						{isComplete && <span className="round-check" aria-hidden="true">✓</span>}
						<span className="visually-hidden">Round {round}: {isComplete ? 'complete' : isActive ? 'current' : 'upcoming'}</span>
					</li>
				)
			})}
		</ol>
	)
}
