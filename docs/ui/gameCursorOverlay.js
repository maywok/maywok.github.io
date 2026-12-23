export function createGameCursorOverlay({
	app,
	cursorAnim = null,
	cursorContainer,
	cursorGlow,
	getVisible = () => true,
	frameSize = 32,
} = {}) {
	const root = document.createElement('div');
	root.id = 'game-cursor';
	root.setAttribute('aria-hidden', 'true');
	root.hidden = true;
	document.body.appendChild(root);

	const frames = Math.max(1, cursorAnim?.totalFrames || Math.round(256 / frameSize) || 1);
	root.style.backgroundImage = "url('./assets/spritesheet/cursor.png')";

	const syncBodyCursor = (visible) => {
		document.body.classList.toggle('ingame-cursor-active', Boolean(visible));
	};

	const update = () => {
		const visible = Boolean(getVisible()) && Boolean(cursorContainer?.visible);
		root.hidden = !visible;
		syncBodyCursor(visible);
		if (!visible || !app?.view) return;

		const rect = app.view.getBoundingClientRect();
		if (!rect.width || !rect.height || !app.renderer.width || !app.renderer.height) return;

		const scaleX = rect.width / app.renderer.width;
		const scaleY = rect.height / app.renderer.height;
		const scale = Number(cursorContainer.scale?.x) || 0.85;
		const sizeX = frameSize * scale * scaleX;
		const sizeY = frameSize * scale * scaleY;
		const frame = Math.max(0, Math.min(frames - 1, Math.floor(cursorAnim?.currentFrame || 0)));
		const glow = Math.max(0.25, Number(cursorGlow?.alpha) || 0.35);

		root.style.width = `${sizeX}px`;
		root.style.height = `${sizeY}px`;
		root.style.backgroundSize = `${sizeX * frames}px ${sizeY}px`;
		root.style.backgroundPosition = `${-frame * sizeX}px 0px`;
		root.style.left = `${rect.left + cursorContainer.position.x * scaleX}px`;
		root.style.top = `${rect.top + cursorContainer.position.y * scaleY}px`;
		root.style.filter = `drop-shadow(0 0 ${Math.round(6 + glow * 10)}px rgba(255, 90, 168, ${Math.min(0.95, 0.45 + glow)}))`;
	};

	return {
		root,
		update,
		destroy: () => {
			syncBodyCursor(false);
			root.remove();
		},
	};
}
