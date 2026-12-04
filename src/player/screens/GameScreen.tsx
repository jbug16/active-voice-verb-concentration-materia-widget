import { useEffect, useRef, useState } from 'react'
import Board from '../components/Board'
import Card from '../components/Card'
import { createRoundDeck, type PlayingCard, type RoundAnswerCard } from '../../game/roundFlow'
import type { Pair } from '../../game/qset'

interface GameScreenProps {
	round: number
	pairs: Pair[]
	onRoundMatched: (answers: RoundAnswerCard[]) => void
	onRoundReady: () => void
}

export default function GameScreen({ round, pairs, onRoundMatched, onRoundReady }: GameScreenProps) {
	const [cards, setCards] = useState<PlayingCard[]>(() => createRoundDeck(round, pairs))
	const [selectedCardIds, setSelectedCardIds] = useState<string[]>([])
	const [feedback, setFeedback] = useState('')
	const [lastComparison, setLastComparison] = useState('')
	const boardRef = useRef<HTMLDivElement>(null)
	const completionShown = useRef(false)
	const matchedPairs = cards.filter((card) => card.matched).length / 2
	const roundMatched = cards.every((card) => card.matched)

	useEffect(() => { boardRef.current?.focus() }, [])

	useEffect(() => {
		if (roundMatched && !completionShown.current) {
			completionShown.current = true
			onRoundReady()
		}
	}, [roundMatched, onRoundReady])

	function handleCardReveal(cardId: string) {
		if (roundMatched) return
		const clickedCard = cards.find((card) => card.id === cardId)
		if (!clickedCard || clickedCard.revealed || clickedCard.matched) return
		const cardNumber = cards.findIndex((card) => card.id === cardId) + 1

		// A mismatch stays readable until the player chooses the next hidden card.
		const turningDown = selectedCardIds.length === 2 ? selectedCardIds : []
		const nextCards = cards.map((card) => {
			if (turningDown.includes(card.id)) return { ...card, revealed: false }
			if (card.id === cardId) return { ...card, revealed: true }
			return card
		})
		const turnedDownMessage = turningDown.length
			? `Cards ${turningDown.map((id) => cards.findIndex((card) => card.id === id) + 1).join(' and ')} turned face down. `
			: ''

		if (selectedCardIds.length !== 1) {
			setCards(nextCards)
			setSelectedCardIds([cardId])
			setFeedback(`${turnedDownMessage}Card ${cardNumber} turned face up.`)
			return
		}

		const firstCardId = selectedCardIds[0]
		const firstCard = cards.find((card) => card.id === firstCardId)
		if (!firstCard) return
		const firstCardNumber = cards.findIndex((card) => card.id === firstCardId) + 1

		if (firstCard.pairId === clickedCard.pairId) {
			const matchNumber = matchedPairs + 1
			const matchedCards = nextCards.map((card) =>
				card.pairId === clickedCard.pairId
					? { ...card, revealed: true, matched: true, matchNumber }
					: card,
			)
			const complete = matchedCards.every((card) => card.matched)
			setCards(matchedCards)
			setSelectedCardIds([])
			setFeedback(`Card ${cardNumber} turned face up. Match, pair ${matchNumber}.${complete ? ' Round complete.' : ''}`)
			setLastComparison(`Match. Card ${firstCardNumber}: ${firstCard.content}. Card ${cardNumber}: ${clickedCard.content}.`)

			if (complete) {
				const answers: RoundAnswerCard[] = matchedCards.map((card) => ({
					content: card.content,
					matchNumber: card.matchNumber!,
				}))
				onRoundMatched(answers)
			}
			return
		}

		setCards(nextCards)
		setSelectedCardIds([firstCardId, cardId])
		setFeedback(`Card ${cardNumber} turned face up. No match. Select another hidden card to continue.`)
		setLastComparison(`No match. Card ${firstCardNumber}: ${firstCard.content}. Card ${cardNumber}: ${clickedCard.content}.`)
	}

	return (
		<Board
			ref={boardRef}
			label={`Round ${round} game board. ${matchedPairs} of ${cards.length / 2} pairs matched.`}
		>
			<span className="visually-hidden" role="status" aria-live="polite">{feedback}</span>
			{lastComparison && (
				<section className="visually-hidden" aria-label="Last cards compared">
					{lastComparison}
				</section>
			)}
			{cards.map((card, index) => (
				<Card
					key={card.id}
					cardNumber={index + 1}
					cardId={card.id}
					revealed={card.revealed || card.matched}
					matched={card.matched}
					matchNumber={card.matchNumber}
					mismatch={selectedCardIds.length === 2 && selectedCardIds.includes(card.id)}
					content={card.content}
					onReveal={() => handleCardReveal(card.id)}
				/>
			))}
		</Board>
	)
}
