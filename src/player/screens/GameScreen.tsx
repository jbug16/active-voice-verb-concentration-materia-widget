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

const MISMATCH_REVEAL_MS = 1200

export default function GameScreen({ round, pairs, onRoundMatched, onRoundReady }: GameScreenProps) {
	const [cards, setCards] = useState<PlayingCard[]>(() => createRoundDeck(round, pairs))
	const [selectedCardIds, setSelectedCardIds] = useState<string[]>([])
	const [isResolvingMismatch, setIsResolvingMismatch] = useState(false)
	const [feedback, setFeedback] = useState('')
	const mismatchTimeout = useRef<number | null>(null)
	const pendingFinalCard = useRef<string | null>(null)

	useEffect(() => () => {
		if (mismatchTimeout.current !== null) {
			window.clearTimeout(mismatchTimeout.current)
		}
	}, [])

	function handleCardReveal(cardId: string) {
		if (isResolvingMismatch || pendingFinalCard.current !== null) return

		const clickedCard = cards.find((card) => card.id === cardId)
		if (!clickedCard || clickedCard.revealed || clickedCard.matched) return

		const revealedCards = cards.map((card) =>
			card.id === cardId ? { ...card, revealed: true } : card,
		)
		setCards(revealedCards)

		if (selectedCardIds.length === 0) {
			setFeedback('')
			setSelectedCardIds([cardId])
			return
		}

		const firstCardId = selectedCardIds[0]
		const firstCard = cards.find((card) => card.id === firstCardId)
		if (!firstCard) {
			setSelectedCardIds([cardId])
			return
		}

		if (firstCard.pairId === clickedCard.pairId) {
			const matchNumber = cards.filter((card) => card.matched).length / 2 + 1
			const matchedCards = revealedCards.map((card) =>
				card.pairId === clickedCard.pairId
					? { ...card, revealed: true, matched: true, matchNumber }
					: card,
			)
			setCards(matchedCards)
			setSelectedCardIds([])
			setFeedback(`Match ${matchNumber}. These cards stay face up.`)

			if (matchedCards.every((card) => card.matched)) {
				pendingFinalCard.current = cardId
				const answers: RoundAnswerCard[] = matchedCards.map((card) => ({
					content: card.content,
					matchNumber: card.matchNumber!,
				}))
				onRoundMatched(answers)
			}
			return
		}

		const mismatchedIds = [firstCardId, cardId]
		setSelectedCardIds(mismatchedIds)
		setIsResolvingMismatch(true)
		setFeedback('No match. These cards will flip back.')
		mismatchTimeout.current = window.setTimeout(() => {
			setCards((currentCards) => currentCards.map((card) =>
				mismatchedIds.includes(card.id) && !card.matched
					? { ...card, revealed: false }
					: card,
			))
			setSelectedCardIds([])
			setIsResolvingMismatch(false)
			mismatchTimeout.current = null
		}, MISMATCH_REVEAL_MS)
	}

	function finishRound(cardId: string) {
		if (pendingFinalCard.current !== cardId) return
		pendingFinalCard.current = null
		onRoundReady()
	}

	return (
		<Board>
			<span className="visually-hidden" role="status" aria-live="polite">{feedback}</span>
			{cards.map((card, index) => (
				<Card
					key={card.id}
					cardNumber={index + 1}
					revealed={card.revealed || card.matched}
					matched={card.matched}
					matchNumber={card.matchNumber}
					mismatch={isResolvingMismatch && selectedCardIds.includes(card.id)}
					content={card.content}
					onReveal={() => handleCardReveal(card.id)}
					onRevealMeasured={(detailsOpen) => {
						if (!detailsOpen) finishRound(card.id)
					}}
					onDetailsClosed={() => finishRound(card.id)}
				/>
			))}
		</Board>
	)
}
