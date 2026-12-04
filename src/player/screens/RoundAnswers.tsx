import Board from '../components/Board'
import Card from '../components/Card'
import type { RoundAnswerCard } from '../../game/roundFlow'

interface RoundAnswersProps {
	level: number
	answers: RoundAnswerCard[]
}

export default function RoundAnswers({ level, answers }: RoundAnswersProps) {
	return (
		<Board label={`Answers for round ${level}. Matched cards have the same pair number.`}>
			{answers.map(({ matchNumber, content }, index) => (
				<Card
					key={`answer-${index}`}
					revealed
					matched
					cardNumber={index + 1}
					matchNumber={matchNumber}
					content={content}
				/>
			))}
		</Board>
	)
}
