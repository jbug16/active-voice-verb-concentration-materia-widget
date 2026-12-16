import React, { forwardRef } from 'react'

interface BoardProps {
    children: React.ReactNode;
    variant?: 'cards' | 'content';
    label?: string;
}

const Board = forwardRef<HTMLDivElement, BoardProps>(function Board({ children, variant = 'cards', label }, ref) {
	return (
		<div
			ref={ref}
			className={`board ${variant === 'content' ? 'board--content' : ''}`}
			role="region"
			aria-label={label ?? (variant === 'content' ? 'Round results and answers' : 'Game board')}
			tabIndex={variant === 'cards' ? 0 : undefined}
		>
			{variant === 'content' ? (
				<div className="board-content">{children}</div>
			) : (
				<div className="card-container">{children}</div>
			)}
		</div>
	)
})

export default Board
