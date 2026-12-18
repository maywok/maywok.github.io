export function rebuildLivingRoomTerminalPanelView(context, { instant = false } = {}) {
	const {
		PIXI,
		PORTFOLIO_HIGHLIGHT_ACCENT,
		PORTFOLIO_HIGHLIGHT_RAINBOW,
		PORTFOLIO_RIGHT_INFO_FONT_FAMILY,
		TERMINAL_AERO_WAVE_AMPLITUDE,
		TERMINAL_ACCENT_COLOR,
		TERMINAL_LABEL_COLORS,
		TERMINAL_LINK_COLOR,
		TERMINAL_RAINBOW_FILL,
		STATIC_TERMINAL_KEYWORDS,
		DEFAULT_TERMINAL_TEXT,
		livingRoomSlideIndex,
		livingRoomState,
		livingRoomTerminalLayout,
		tvBroTitle,
		tvBroSub,
		tvTerminalSlideTitle,
		tvTerminalSlideValue,
		tvTerminalOverviewLabel,
		tvTerminalOverviewText,
		tvTerminalDesignHeaderBg = null,
		tvTerminalDesignLabel,
		tvTerminalDesignText,
		tvTerminalTechHeaderBg = null,
		tvTerminalTechLabel,
		tvTerminalTechText,
		tvTerminalHighlightsLabel,
		tvTerminalHighlights,
		tvTerminalLinksLabel,
		tvTerminalLinks,
		tvTerminalDesignWaveCover,
		tvTerminalDesignWave,
		tvTerminalDesignWaveMask,
		tvTerminalLines,
		tvTerminalCursor,
		tvTerminalStartX,
		tvTerminalStartY,
		tvTerminalFontSize,
		getTerminalDesignWaveGlyphs,
		getActiveProject,
		getActiveSection = () => null,
		getSectionsForProject = () => [],
		getSlidesForProject = () => [],
		getActiveSlide,
		dedupeKeywordRules,
		normalizeHighlight,
		destroyContainerChildren,
		clearTerminalDesignWave,
		setTerminalText,
		setTerminalOverviewText,
		wrapTerminalText,
		buildTerminalDesignWave,
		shouldIgnoreLinkTap = () => false,
		terminalSectionExpanded = { design: true, technical: true },
		terminalSectionHovered = { design: false, technical: false },
	} = context;

	const project = getActiveProject();
	const sections = getSectionsForProject(project);
	const section = getActiveSection();
	const slidesInView = getSlidesForProject(project);
	const slide = getActiveSlide();
	const approxChars = Math.max(16, Math.floor((livingRoomTerminalLayout.w - 16) / 9.8));
	const resolvedHighlights = slide.highlights ?? section?.highlights ?? project.highlights ?? [];
	const seenLinkUrls = new Set();
	const linkDefs = [...(slide.links || []), ...(section?.links || []), ...(project.links || [])]
		.filter((link) => {
			if (!link?.label || !link?.url) return false;
			if (seenLinkUrls.has(link.url)) return false;
			seenLinkUrls.add(link.url);
			return true;
		});
	const nextTerminalLinkLabelSet = new Set(linkDefs.map((link) => String(link.label).toLowerCase()));
	const nextTerminalKeywordRules = dedupeKeywordRules([
		...STATIC_TERMINAL_KEYWORDS,
		...resolvedHighlights.map((entry) => normalizeHighlight(entry)).filter(Boolean),
		{ text: 'bro', style: PORTFOLIO_HIGHLIGHT_ACCENT },
	]);
	
	tvBroTitle.text = 'TERMINAL';
	tvBroSub.visible = false;
	tvTerminalSlideTitle.visible = false;
	tvTerminalSlideValue.visible = false;
	tvTerminalOverviewLabel.visible = false;
	tvTerminalOverviewText.visible = false;
	tvTerminalDesignLabel.visible = false;
	tvTerminalDesignText.visible = false;
	tvTerminalTechLabel.visible = false;
	tvTerminalTechText.visible = false;
	if (tvTerminalDesignHeaderBg) {
		tvTerminalDesignHeaderBg.visible = false;
		tvTerminalDesignHeaderBg.clear();
	}
	if (tvTerminalTechHeaderBg) {
		tvTerminalTechHeaderBg.visible = false;
		tvTerminalTechHeaderBg.clear();
	}
	tvTerminalHighlightsLabel.visible = false;
	tvTerminalHighlights.visible = false;
	tvTerminalLinksLabel.visible = false;
	tvTerminalLinks.visible = false;
	tvTerminalDesignWaveCover.visible = false;
	tvTerminalDesignWave.visible = false;
	tvTerminalLines.visible = true;
	destroyContainerChildren(tvTerminalHighlights);
	destroyContainerChildren(tvTerminalLinks);
	clearTerminalDesignWave();

	let nextText = null;
	let contentBottomY = livingRoomTerminalLayout.bodyTopY ?? livingRoomTerminalLayout.y;
	let nextSourceKey = `${project.id}:${livingRoomSlideIndex}:${livingRoomState.emptyPreviewWord}`;
	const useHomeStructuredMinimal = project.useDesktopFeed && project.id === 'default-home';
	if (project.status === 'empty') {
		nextText = `Nothing here yet ${livingRoomState.emptyPreviewWord}`;
		setTerminalOverviewText('', `${nextSourceKey}:overview-empty`, { instant: true });
	} else if (project.useDesktopFeed && !useHomeStructuredMinimal) {
		nextText = DEFAULT_TERMINAL_TEXT;
		setTerminalOverviewText('', `${nextSourceKey}:overview-home`, { instant: true });
	} else {
		const showExtendedSections = !useHomeStructuredMinimal;
		tvTerminalLines.visible = false;
		tvTerminalCursor.visible = false;
		tvTerminalDesignLabel.visible = showExtendedSections;
		tvTerminalDesignText.visible = showExtendedSections;
		tvTerminalTechLabel.visible = showExtendedSections;
		tvTerminalTechText.visible = showExtendedSections;
		tvTerminalSlideTitle.visible = true;
		tvTerminalSlideValue.visible = true;
		tvTerminalOverviewLabel.visible = true;
		tvTerminalOverviewText.visible = true;
		tvTerminalHighlightsLabel.visible = showExtendedSections;
		tvTerminalHighlights.visible = showExtendedSections;
		tvTerminalLinksLabel.visible = showExtendedSections;
		tvTerminalLinks.visible = showExtendedSections;
		setTerminalText('', `${project.id}:${livingRoomSlideIndex}:structured-clear`, { instant: true });

		const terminalX = tvTerminalStartX;
		let y = tvTerminalStartY;
		const infoWidth = Math.max(90, livingRoomTerminalLayout.w - 4);
		const sectionLabelSize = Math.max(10, tvTerminalFontSize - 1);
		const sectionBodySize = Math.max(11, tvTerminalFontSize);
		const sectionLineHeight = Math.max(16, Math.round(sectionBodySize * 1.55));
		const sectionLabelGap = 14;
		const sectionGap = 14;
		tvTerminalSlideTitle.style.fill = TERMINAL_LABEL_COLORS.SLIDE;
		tvTerminalOverviewLabel.style.fill = TERMINAL_LABEL_COLORS.OVERVIEW;
		tvTerminalDesignLabel.style.fill = TERMINAL_LABEL_COLORS.DESIGN;
		tvTerminalTechLabel.style.fill = TERMINAL_LABEL_COLORS.TECHNICAL;
		tvTerminalHighlightsLabel.style.fill = TERMINAL_LABEL_COLORS.HIGHLIGHTS;
		tvTerminalLinksLabel.style.fill = TERMINAL_LABEL_COLORS.LINKS;
		tvTerminalSlideTitle.style.fontSize = sectionLabelSize;
		tvTerminalOverviewLabel.style.fontSize = sectionLabelSize;
		tvTerminalDesignLabel.style.fontSize = sectionLabelSize;
		tvTerminalTechLabel.style.fontSize = sectionLabelSize;
		tvTerminalSlideValue.style.fontSize = sectionBodySize;
		tvTerminalSlideValue.style.lineHeight = sectionLineHeight;
		tvTerminalSlideValue.style.wordWrapWidth = infoWidth;
		tvTerminalSlideValue.style.fill = useHomeStructuredMinimal ? 0xffffff : 0xe9dfcd;
		tvTerminalOverviewText.style.fontSize = sectionBodySize;
		tvTerminalOverviewText.style.lineHeight = sectionLineHeight;
		tvTerminalOverviewText.style.wordWrapWidth = infoWidth;
		tvTerminalDesignText.style.fontSize = sectionBodySize;
		tvTerminalDesignText.style.lineHeight = sectionLineHeight;
		tvTerminalTechText.style.fontSize = sectionBodySize;
		tvTerminalTechText.style.lineHeight = sectionLineHeight;
		tvTerminalDesignText.style.wordWrapWidth = infoWidth;
		tvTerminalTechText.style.wordWrapWidth = infoWidth;

		const hasMultipleSections = Array.isArray(sections) && sections.length > 1 && section?.label;
		const slideCount = Math.max(1, slidesInView.length);
		const displaySlideNum = (livingRoomSlideIndex % slideCount + slideCount) % slideCount + 1;
		tvTerminalSlideTitle.text = useHomeStructuredMinimal
			? 'SLIDE'
			: (hasMultipleSections && slideCount > 1
				? `${String(section.label).toUpperCase()}  ${displaySlideNum} / ${slideCount}`
				: (hasMultipleSections ? String(section.label).toUpperCase() : 'SLIDE'));
		tvTerminalSlideTitle.position.set(terminalX, y);
		y += sectionLabelGap;
		tvTerminalSlideValue.text = useHomeStructuredMinimal
			? String(project.title || slide.title || 'Main Page')
			: String(slide.title || 'Untitled');
		tvTerminalSlideValue.position.set(terminalX, y);
		y += tvTerminalSlideValue.height + sectionGap;

		tvTerminalOverviewLabel.text = 'OVERVIEW';
		tvTerminalOverviewLabel.position.set(terminalX, y);
		y += sectionLabelGap;
		tvTerminalOverviewText.position.set(terminalX, y);
		const overviewBody = useHomeStructuredMinimal
			? (slide.overview || project.summary || 'Thanks for visiting my page!')
			: (slide.overview ?? section?.overview ?? project.overview ?? project.summary ?? 'No overview provided.');
		const overviewLineCount = Math.max(1, wrapTerminalText(overviewBody, approxChars).length);
		const overviewReservedHeight = overviewLineCount * sectionLineHeight;
		// Key by project so switching slides/subsets with identical copy does not re-type it.
		setTerminalOverviewText(overviewBody, `${project.id}:overview`, { instant });
		y += overviewReservedHeight + sectionGap;
		contentBottomY = y + 8;

		if (showExtendedSections) {
			const headerH = Math.max(20, sectionLabelSize + 10);
			const drawAccordionHeader = (bg, x, topY, w, h, color, open, hovered) => {
				if (!bg) return;
				bg.visible = true;
				bg.clear();
				const fill = (open || hovered) ? 0x15273b : 0x0c1826;
				const borderAlpha = open ? 0.62 : (hovered ? 0.48 : 0.24);
				bg.beginFill(fill, 0.94);
				bg.lineStyle(1, color, borderAlpha);
				bg.drawRoundedRect(x, topY, w, h, 4);
				bg.endFill();
				// Subtle colored left accent bar.
				bg.lineStyle(0);
				bg.beginFill(color, open ? 0.95 : (hovered ? 0.72 : 0.42));
				bg.drawRoundedRect(x + 1, topY + 2, 2.5, Math.max(4, h - 4), 1.5);
				bg.endFill();
				// Right-side chevron indicator (> when collapsed, v when expanded).
				const cx = x + w - 12;
				const cy = topY + h * 0.5;
				bg.lineStyle(1.6, color, open ? 0.96 : (hovered ? 0.86 : 0.62));
				if (open) {
					bg.moveTo(cx - 3.5, cy - 1.5);
					bg.lineTo(cx, cy + 2);
					bg.lineTo(cx + 3.5, cy - 1.5);
				} else {
					bg.moveTo(cx - 1.5, cy - 3.5);
					bg.lineTo(cx + 2, cy);
					bg.lineTo(cx - 1.5, cy + 3.5);
				}
				bg.hitArea = new PIXI.Rectangle(x, topY, w, h);
				bg._accordionRect = { x, y: topY, w, h, color };
			};

			const designOpen = Boolean(terminalSectionExpanded?.design);
			const designHovered = Boolean(terminalSectionHovered?.design);
			tvTerminalDesignLabel.text = 'DESIGN';
			drawAccordionHeader(tvTerminalDesignHeaderBg, terminalX, y, infoWidth, headerH, TERMINAL_LABEL_COLORS.DESIGN, designOpen, designHovered);
			tvTerminalDesignLabel.position.set(terminalX + 10, Math.round(y + (headerH - tvTerminalDesignLabel.height) * 0.5));
			y += headerH + (designOpen ? 6 : 8);

			tvTerminalDesignText.visible = designOpen;
			if (designOpen) {
				const designBody = slide.design ?? section?.design ?? project.design ?? 'No design notes provided.';
				tvTerminalDesignText.text = buildTerminalDesignWave(designBody, {
					fontSize: sectionBodySize,
					lineHeight: sectionLineHeight,
					wrapWidth: infoWidth,
				});
				const terminalDesignWaveGlyphs = typeof getTerminalDesignWaveGlyphs === 'function'
					? (getTerminalDesignWaveGlyphs() || [])
					: [];
				tvTerminalDesignText.position.set(terminalX, y);
				tvTerminalDesignWaveCover.position.set(terminalX, y);
				tvTerminalDesignWave.position.set(terminalX, y);
				tvTerminalDesignWave.visible = tvTerminalDesignText.visible && terminalDesignWaveGlyphs.length > 0;
				tvTerminalDesignWaveMask.clear();
				if (terminalDesignWaveGlyphs.length > 0) {
					const waveMaskPadY = Math.max(1, TERMINAL_AERO_WAVE_AMPLITUDE + 1.1);
					tvTerminalDesignWaveMask.beginFill(0xffffff, 1);
					tvTerminalDesignWaveMask.drawRect(
						terminalX - 1,
						y - waveMaskPadY,
						infoWidth + 2,
						tvTerminalDesignText.height + waveMaskPadY * 2,
					);
					tvTerminalDesignWaveMask.endFill();
				}
				y += tvTerminalDesignText.height + sectionGap;
			} else {
				clearTerminalDesignWave();
			}

			const techOpen = Boolean(terminalSectionExpanded?.technical);
			const techHovered = Boolean(terminalSectionHovered?.technical);
			tvTerminalTechLabel.text = 'TECHNICAL';
			drawAccordionHeader(tvTerminalTechHeaderBg, terminalX, y, infoWidth, headerH, TERMINAL_LABEL_COLORS.TECHNICAL, techOpen, techHovered);
			tvTerminalTechLabel.position.set(terminalX + 10, Math.round(y + (headerH - tvTerminalTechLabel.height) * 0.5));
			y += headerH + (techOpen ? 6 : 10);

			tvTerminalTechText.visible = techOpen;
			if (techOpen) {
				tvTerminalTechText.text = slide.technical ?? section?.technical ?? project.technical ?? 'No technical notes provided.';
				tvTerminalTechText.position.set(terminalX, y);
				y += tvTerminalTechText.height + 12;
			}

			let chipX = 0;
			let chipY = 0;
			const highlightText = resolvedHighlights
				.map((entry) => normalizeHighlight(entry)?.text)
				.filter(Boolean)
				.join(' / ');
			for (const rawHighlight of resolvedHighlights) {
				const highlight = normalizeHighlight(rawHighlight);
				if (!highlight) continue;
				const chip = new PIXI.Container();
				const chipBg = new PIXI.Graphics();
				const chipText = new PIXI.Text(highlight.text, {
					fontFamily: PORTFOLIO_RIGHT_INFO_FONT_FAMILY,
					fontSize: 9,
					fill: highlight.style === PORTFOLIO_HIGHLIGHT_RAINBOW ? TERMINAL_RAINBOW_FILL : TERMINAL_ACCENT_COLOR,
					letterSpacing: 0.5,
				});
				const chipPadX = 7;
				const chipW = Math.ceil(chipText.width + chipPadX * 2);
				const chipH = 16;
				if (chipX > 0 && chipX + chipW > infoWidth) {
					chipX = 0;
					chipY += chipH + 5;
				}
				chipBg.beginFill(0x2e5162, 0.72);
				chipBg.lineStyle(1, highlight.style === PORTFOLIO_HIGHLIGHT_RAINBOW ? 0xff7fc1 : 0x7fc9ff, 0.82);
				chipBg.drawRoundedRect(0, 0, chipW, chipH, 4);
				chipBg.endFill();
				chipText.position.set(chipPadX, 4);
				chip.addChild(chipBg, chipText);
				chip.position.set(chipX, chipY);
				chipX += chipW + 6;
				tvTerminalHighlights.addChild(chip);
			}

			let linkY = 0;
			for (const linkDef of linkDefs) {
				const row = new PIXI.Container();
				const linkText = new PIXI.Text(`> ${linkDef.label}`, {
					fontFamily: PORTFOLIO_RIGHT_INFO_FONT_FAMILY,
					fontSize: 9,
					fill: TERMINAL_LINK_COLOR,
					letterSpacing: 0.5,
				});
				const underline = new PIXI.Graphics();
				underline.lineStyle(1, TERMINAL_LINK_COLOR, 0.72);
				underline.moveTo(0, linkText.height + 1);
				underline.lineTo(linkText.width, linkText.height + 1);
				row.addChild(linkText, underline);
				row.position.set(0, linkY);
				row.eventMode = 'static';
				row.cursor = 'pointer';
				row.on('pointerover', () => {
					linkText.style.fill = 0xffffff;
					underline.tint = 0xffffff;
				});
				row.on('pointerout', () => {
					linkText.style.fill = TERMINAL_LINK_COLOR;
					underline.tint = TERMINAL_LINK_COLOR;
				});
				row.on('pointertap', () => {
					if (shouldIgnoreLinkTap()) return;
					try {
						window.open(linkDef.url, '_blank', 'noopener');
					} catch (_) {}
				});
				tvTerminalLinks.addChild(row);
				linkY += linkText.height + 7;
			}

			const terminalBottom = livingRoomTerminalLayout.y + livingRoomTerminalLayout.h - 6;
			const highlightsBlockHeight = tvTerminalHighlightsLabel.height + 6 + (tvTerminalHighlights.height || (highlightText ? 16 : 0));
			const linksBlockHeight = tvTerminalLinksLabel.height + 6 + (tvTerminalLinks.height || 0);
			const footerGap = 12;
			const footerTotal = highlightsBlockHeight + footerGap + linksBlockHeight;
			const footerStartY = Math.max(y + 10, terminalBottom - footerTotal);

			tvTerminalHighlightsLabel.position.set(terminalX, footerStartY);
			tvTerminalHighlights.position.set(terminalX, footerStartY + tvTerminalHighlightsLabel.height + 6);

			const linksStartY = tvTerminalHighlights.position.y + (tvTerminalHighlights.height || (highlightText ? 16 : 0)) + footerGap;
			tvTerminalLinksLabel.position.set(terminalX, linksStartY);
			tvTerminalLinks.position.set(terminalX, linksStartY + tvTerminalLinksLabel.height + 6);
			contentBottomY = tvTerminalLinks.position.y + (tvTerminalLinks.height || 0) + 12;
		}
	}

	if (nextText !== null) {
		setTerminalText(nextText, nextSourceKey, { instant });
	}

	return {
		terminalKeywordRules: nextTerminalKeywordRules,
		terminalLinkLabelSet: nextTerminalLinkLabelSet,
		contentBottomY,
	};
}
