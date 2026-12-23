const CONTACT_ENDPOINT = 'https://api.web3forms.com/submit';
const CONTACT_ACCESS_KEY = '225a1459-7466-4a36-a998-75ed08a65ee8';

function isValidEmail(value) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function setStatus(node, text, kind = '') {
	if (!node) return;
	node.textContent = text;
	node.dataset.kind = kind;
}

export function createContactMessenger(options = {}) {
	const {
		app,
		uiTopLayer,
		onOpen = () => {},
		onClose = () => {},
	} = options;

	if (!app || !uiTopLayer) {
		throw new Error('createContactMessenger requires app and uiTopLayer');
	}

	const root = document.createElement('div');
	root.className = 'contact-messenger';
	root.hidden = true;
	root.setAttribute('role', 'dialog');
	root.setAttribute('aria-labelledby', 'contact-messenger-title');
	root.innerHTML = `
		<div class="contact-messenger-buddy">
			<div class="contact-messenger-avatar" aria-hidden="true">MW</div>
			<div>
				<div class="contact-messenger-buddy-name">Mason Walker</div>
				<div class="contact-messenger-buddy-status"><span></span> Online</div>
			</div>
		</div>
		<div class="contact-messenger-log" data-contact-log>
			<div class="contact-messenger-system">Conversation started. Send a message and it will land in my inbox.</div>
			<div class="contact-messenger-bubble is-them">
				<div class="contact-messenger-bubble-meta">Mason Walker</div>
				<p>Hey, thanks for stopping by. Leave your name, email, and a note, and I will get back to you.</p>
			</div>
		</div>
		<form class="contact-messenger-form" data-contact-form novalidate>
			<label class="contact-messenger-field">
				<span>Screen name</span>
				<input name="name" type="text" maxlength="80" autocomplete="name" required />
			</label>
			<label class="contact-messenger-field">
				<span>Email</span>
				<input name="email" type="email" maxlength="120" autocomplete="email" required />
			</label>
			<label class="contact-messenger-field contact-messenger-field-message">
				<span>Message</span>
				<textarea name="message" rows="3" maxlength="2000" required></textarea>
			</label>
			<input class="contact-messenger-honey" name="company" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" />
			<div class="contact-messenger-actions">
				<p class="contact-messenger-status" data-contact-status>Ready</p>
				<button type="submit" class="contact-messenger-send">Send</button>
			</div>
		</form>
	`;
	document.body.appendChild(root);

	const form = root.querySelector('[data-contact-form]');
	const log = root.querySelector('[data-contact-log]');
	const status = root.querySelector('[data-contact-status]');
	const sendButton = root.querySelector('.contact-messenger-send');
	const nameInput = form.elements.name;
	const emailInput = form.elements.email;
	const messageInput = form.elements.message;
	const honeyInput = form.elements.company;

	const panel = new PIXI.Container();
	panel.sortableChildren = true;
	panel.zIndex = 4200;
	panel.visible = false;
	panel.eventMode = 'static';
	uiTopLayer.addChild(panel);

	const glow = new PIXI.Graphics();
	const bg = new PIXI.Graphics();
	const chrome = new PIXI.Graphics();
	const dragStrip = new PIXI.Graphics();
	const title = new PIXI.Text('INSTANT MESSAGE', {
		fontFamily: 'Minecraft, monospace',
		fontSize: 12,
		fill: 0x9dffd8,
		letterSpacing: 1,
	});
	title.anchor.set(0, 0.5);
	const closeBtn = new PIXI.Container();
	const closeBg = new PIXI.Graphics();
	const closeText = new PIXI.Text('X', {
		fontFamily: 'Minecraft, monospace',
		fontSize: 11,
		fill: 0xffffff,
	});
	closeText.anchor.set(0.5);
	closeBtn.addChild(closeBg, closeText);
	closeBtn.eventMode = 'static';
	closeBtn.cursor = 'pointer';
	dragStrip.eventMode = 'static';
	dragStrip.cursor = 'move';
	panel.addChild(glow, bg, chrome, dragStrip, title, closeBtn);

	const headerH = 28;
	const inset = 8;
	let panelW = 420;
	let panelH = 468;
	let openState = false;
	let sending = false;
	let lastFocus = null;
	let customPosition = false;
	const drag = { active: false, offsetX: 0, offsetY: 0 };

	const getPanelSize = () => {
		const maxW = Math.max(280, app.renderer.width - 20);
		const maxH = Math.max(320, app.renderer.height - 20);
		panelW = Math.min(420, maxW);
		panelH = Math.min(app.renderer.width < 640 ? maxH : 468, maxH);
	};

	const clampPanel = () => {
		const maxX = Math.max(8, app.renderer.width - panelW - 8);
		const maxY = Math.max(8, app.renderer.height - panelH - 8);
		panel.position.set(
			Math.max(8, Math.min(maxX, panel.position.x)),
			Math.max(8, Math.min(maxY, panel.position.y)),
		);
	};

	const centerPanel = () => {
		panel.position.set(
			Math.round((app.renderer.width - panelW) * 0.5),
			Math.round((app.renderer.height - panelH) * 0.5),
		);
		customPosition = false;
	};

	const drawClose = (hover = false) => {
		closeBg.clear();
		closeBg.beginFill(hover ? 0x1d3b34 : 0x10241f, 1);
		closeBg.lineStyle(1, 0x22f3c8, hover ? 0.95 : 0.7);
		closeBg.drawRect(0, 0, 22, 20);
		closeBg.endFill();
		closeText.position.set(11, 10);
	};

	const drawPanel = () => {
		glow.clear();
		glow.beginFill(0x22f3c8, 0.08);
		glow.drawRect(-4, -4, panelW + 8, panelH + 8);
		glow.endFill();

		bg.clear();
		bg.beginFill(0x07110e, 0.96);
		bg.lineStyle(2, 0x1cff73, 0.82);
		bg.drawRect(0, 0, panelW, panelH);
		bg.endFill();

		chrome.clear();
		chrome.beginFill(0x0d241c, 1);
		chrome.drawRect(2, 2, panelW - 4, headerH);
		chrome.endFill();
		chrome.lineStyle(1, 0x1cff73, 0.45);
		chrome.moveTo(2, headerH + 2);
		chrome.lineTo(panelW - 2, headerH + 2);

		dragStrip.clear();
		dragStrip.beginFill(0xffffff, 0.001);
		dragStrip.drawRect(0, 0, panelW - 32, headerH + 2);
		dragStrip.endFill();

		title.position.set(10, headerH * 0.5 + 1);
		closeBtn.position.set(panelW - 28, 5);
		drawClose(false);
	};

	const syncHtmlToPanel = () => {
		if (!openState) return;
		const canvas = app.view;
		const rect = canvas.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		const scaleX = rect.width / app.renderer.width;
		const scaleY = rect.height / app.renderer.height;
		const left = rect.left + (panel.position.x + inset) * scaleX;
		const top = rect.top + (panel.position.y + headerH + inset) * scaleY;
		const width = Math.max(120, (panelW - inset * 2) * scaleX);
		const height = Math.max(160, (panelH - headerH - inset * 2) * scaleY);
		root.style.left = `${left}px`;
		root.style.top = `${top}px`;
		root.style.width = `${width}px`;
		root.style.height = `${height}px`;
	};

	const layoutPanel = () => {
		getPanelSize();
		drawPanel();
		if (customPosition) clampPanel();
		else centerPanel();
		syncHtmlToPanel();
	};

	const appendBubble = (who, text, outgoing) => {
		const bubble = document.createElement('div');
		bubble.className = `contact-messenger-bubble ${outgoing ? 'is-me' : 'is-them'}`;
		const meta = document.createElement('div');
		meta.className = 'contact-messenger-bubble-meta';
		meta.textContent = who;
		const body = document.createElement('p');
		body.textContent = text;
		bubble.append(meta, body);
		log.appendChild(bubble);
		log.scrollTop = log.scrollHeight;
	};

	const close = () => {
		if (!openState) return;
		openState = false;
		drag.active = false;
		panel.visible = false;
		root.hidden = true;
		document.body.classList.remove('contact-messenger-open');
		onClose();
		if (lastFocus && typeof lastFocus.focus === 'function') {
			try { lastFocus.focus(); } catch (_) {}
		}
	};

	const open = () => {
		if (openState) return;
		openState = true;
		lastFocus = document.activeElement;
		layoutPanel();
		panel.visible = true;
		root.hidden = false;
		document.body.classList.add('contact-messenger-open');
		setStatus(status, 'Ready');
		onOpen();
		window.setTimeout(() => nameInput?.focus(), 30);
	};

	closeBtn.on('pointerover', () => drawClose(true));
	closeBtn.on('pointerout', () => drawClose(false));
	closeBtn.on('pointertap', () => close());

	dragStrip.on('pointerdown', (event) => {
		const local = event.getLocalPosition(uiTopLayer);
		drag.active = true;
		drag.offsetX = panel.position.x - local.x;
		drag.offsetY = panel.position.y - local.y;
		customPosition = true;
	});
	const stopDrag = () => {
		drag.active = false;
	};
	dragStrip.on('pointerup', stopDrag);
	dragStrip.on('pointerupoutside', stopDrag);
	uiTopLayer.eventMode = 'static';
	uiTopLayer.on('pointermove', (event) => {
		if (!drag.active || !openState) return;
		const local = event.getLocalPosition(uiTopLayer);
		panel.position.set(local.x + drag.offsetX, local.y + drag.offsetY);
		clampPanel();
		syncHtmlToPanel();
	});

	root.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			close();
		}
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		if (sending) return;

		const name = String(nameInput.value || '').trim();
		const email = String(emailInput.value || '').trim();
		const message = String(messageInput.value || '').trim();
		const honey = String(honeyInput.value || '').trim();

		if (!name) {
			setStatus(status, 'Enter a screen name.', 'error');
			nameInput.focus();
			return;
		}
		if (!isValidEmail(email)) {
			setStatus(status, 'Enter a valid email.', 'error');
			emailInput.focus();
			return;
		}
		if (message.length < 4) {
			setStatus(status, 'Write a short message first.', 'error');
			messageInput.focus();
			return;
		}

		appendBubble(name, message, true);

		if (honey) {
			setStatus(status, 'Message sent.', 'ok');
			form.reset();
			return;
		}

		sending = true;
		sendButton.disabled = true;
		setStatus(status, 'Sending...');

		if (!CONTACT_ACCESS_KEY) {
			setStatus(status, 'Could not send. Try again in a moment.', 'error');
			appendBubble('System', 'The message did not go through. Please try again.', false);
			sending = false;
			sendButton.disabled = false;
			return;
		}

		let timeoutId = 0;
		try {
			const controller = new AbortController();
			timeoutId = window.setTimeout(() => controller.abort(), 12000);
			const response = await fetch(CONTACT_ENDPOINT, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Accept: 'application/json',
				},
				body: JSON.stringify({
					access_key: CONTACT_ACCESS_KEY,
					name,
					email,
					message,
					subject: 'New message from masonwalker.work',
					from_name: 'masonwalker.work',
					replyto: email,
					botcheck: false,
				}),
				signal: controller.signal,
			});
			const payload = await response.json().catch(() => ({}));
			if (!response.ok || payload.success === false) {
				throw new Error(payload.message || payload.body?.message || 'Send failed');
			}
			setStatus(status, 'Message sent. I will reply by email.', 'ok');
			appendBubble('Mason Walker', 'Got it. Thanks for writing. I will reply to your email.', false);
			form.reset();
		} catch (error) {
			setStatus(status, 'Could not send. Try again in a moment.', 'error');
			appendBubble('System', 'The message did not go through. Please try again.', false);
		} finally {
			if (timeoutId) window.clearTimeout(timeoutId);
			sending = false;
			sendButton.disabled = false;
		}
	});

	layoutPanel();

	return {
		open,
		close,
		update: () => {
			if (!openState) return;
			syncHtmlToPanel();
		},
		resize: () => {
			if (!openState) {
				getPanelSize();
				return;
			}
			layoutPanel();
		},
		isOpen: () => openState,
		root,
		container: panel,
	};
}
