import { useId, useLayoutEffect, useRef, useState } from 'react'

interface CardProps {
	revealed: boolean
	content: string
	cardNumber?: number
	matched?: boolean
	matchNumber?: number
	mismatch?: boolean
	onReveal?: () => void
	onRevealMeasured?: (detailsOpen: boolean) => void
	onDetailsClosed?: () => void
}

export default function Card({
	revealed,
	content,
	cardNumber,
	matched = false,
	matchNumber,
	mismatch = false,
	onReveal,
	onRevealMeasured,
	onDetailsClosed,
}: CardProps) {
	const [hasOverflow, setHasOverflow] = useState(false)
	const cardRef = useRef<HTMLDivElement>(null)
	const previewRef = useRef<HTMLDivElement>(null)
	const textRef = useRef<HTMLParagraphElement>(null)
	const triggerRef = useRef<HTMLButtonElement>(null)
	const dialogRef = useRef<HTMLDialogElement>(null)
	const returnFocusRef = useRef<HTMLElement | null>(null)
	const previouslyRevealed = useRef(revealed)
	const titleId = useId()
	const previewId = useId()

	function openDetails(): boolean {
		const dialog = dialogRef.current
		if (!dialog) return false
		if (dialog.open) return true

		const focused = document.activeElement
		returnFocusRef.current = focused instanceof HTMLElement && focused !== document.body
			? focused
			: null
		dialog.showModal()
		return true
	}

	function handleClose() {
		const target = returnFocusRef.current
		returnFocusRef.current = null
		if (target?.isConnected) {
			target.focus()
		} else {
			triggerRef.current?.focus()
		}
		onDetailsClosed?.()
	}

	useLayoutEffect(() => {
		const newlyRevealed = revealed && !previouslyRevealed.current
		previouslyRevealed.current = revealed

		if (!revealed) {
			setHasOverflow(false)
			if (dialogRef.current?.open) dialogRef.current.close()
			return
		}

		const card = cardRef.current
		const preview = previewRef.current
		const text = textRef.current
		if (!card || !preview || !text) return

		let active = true
		let checkAutoOpen = newlyRevealed
		const measure = () => {
			if (!active) return
			const previewStyle = getComputedStyle(preview)
			const textStyle = getComputedStyle(text)
			const availableHeight = preview.clientHeight -
				parseFloat(previewStyle.paddingTop) - parseFloat(previewStyle.paddingBottom)
			const availableWidth = text.clientWidth
			const lineHeight = parseFloat(textStyle.lineHeight)

			if (Number.isFinite(lineHeight) && lineHeight > 0) {
				const lines = String(Math.max(1, Math.floor(availableHeight / lineHeight)))
				if (preview.style.getPropertyValue('--card-preview-lines') !== lines) {
					preview.style.setProperty('--card-preview-lines', lines)
				}
			}

			const overflow = text.scrollHeight > availableHeight + 1 ||
				text.scrollWidth > availableWidth + 1
			setHasOverflow(overflow)

			if (checkAutoOpen) {
				checkAutoOpen = false
				const detailsOpen = overflow ? openDetails() : false
				onRevealMeasured?.(detailsOpen)
			}
		}

		const observer = new ResizeObserver(measure)
		observer.observe(card)
		observer.observe(preview)
		observer.observe(text)
		measure()
		void document.fonts.ready.then(measure)

		return () => {
			active = false
			observer.disconnect()
		}
	}, [revealed, content])

	if (!revealed) {
		return (
			<button
				className="card-hidden"
				type="button"
				disabled={!onReveal}
				aria-label={`Reveal card ${cardNumber ?? ''}`.trim()}
				onClick={onReveal}
			/>
		)
	}

	return (
		<div
			className={[
				'card-revealed',
				hasOverflow && 'card-revealed--long',
				matched && 'card-revealed--matched',
				mismatch && 'card-revealed--mismatch',
			].filter(Boolean).join(' ')}
			data-match-number={matched ? matchNumber : undefined}
			ref={cardRef}
		>
			{(matched || mismatch) && (
				<span className={`card-status-badge ${matched ? 'card-status-badge--matched' : 'card-status-badge--mismatch'}`}>
					{matched ? (
						<span aria-label={`Matched pair ${matchNumber}`} title={`Matched pair ${matchNumber}`}>
							{matchNumber}
						</span>
					) : 'NO MATCH'}
				</span>
			)}
			<div className="card-preview" ref={previewRef}>
				<div className="card-preview-clip">
					<p className="card-content" id={previewId} ref={textRef}>{content}</p>
				</div>
			</div>
			{hasOverflow && (
				<button
					className="card-detail-trigger"
					type="button"
					aria-label="Open full card text"
					aria-haspopup="dialog"
					aria-describedby={previewId}
					onClick={() => openDetails()}
					ref={triggerRef}
				/>
			)}
			<dialog className="card-detail" aria-labelledby={titleId} onClose={handleClose} ref={dialogRef}>
				<div className="card-detail-header">
					<h2 id={titleId}>Card text</h2>
					<button className="card-detail-close" type="button" onClick={() => dialogRef.current?.close()} autoFocus>
						Close<span className="visually-hidden"> card text</span>
					</button>
				</div>
				<div className="card-detail-content" role="region" aria-label="Full card text" tabIndex={0}>
					<p>{content}</p>
				</div>
			</dialog>
		</div>
	)
}
