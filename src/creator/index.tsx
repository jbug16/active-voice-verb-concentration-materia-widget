import { createRef, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App, { type CreatorHandle } from './App'
import { DEFAULT_GAME_TITLE, emptyPairs, getGameTitle, isSupportedQsetVersion, parsePairs, type Pair } from '../game/qset'
import './styles/creator.scss'

const rootElement = document.getElementById('root')

if (!rootElement) {
	throw new Error('Materia creator root element was not found')
}

const root = createRoot(rootElement)
const creator = createRef<CreatorHandle>()

function renderCreator(title: string, pairs: Pair[] | null) {
	root.render(
		<StrictMode>
			<App ref={creator} initialTitle={title} initialPairs={pairs} />
		</StrictMode>,
	)
}

Materia.CreatorCore.start({
	initNewWidget: () => renderCreator(DEFAULT_GAME_TITLE, emptyPairs()),
	// The bundled creatorcore.js passes (widget, title, qset, version), while
	// the MWDK typings list (title, widgetInstance, qset, version).
	initExistingWidget: (first, second, qset, version) => {
		const instanceTitle = typeof first === 'string' ? first : typeof second === 'string' ? second : ''
		const title = getGameTitle(qset, instanceTitle)
		renderCreator(title, isSupportedQsetVersion(version) ? parsePairs(qset) : null)
	},
	onSaveClicked: () => {
		if (creator.current) creator.current.save()
		else Materia.CreatorCore.cancelSave('The creator is still loading. Please try again.')
	},
	onSaveComplete: (_title, _widget, qset) => creator.current?.onSaveComplete(qset),
	manualResize: false,
})
