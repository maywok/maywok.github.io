export const BASE_MOOD = {
	waveTint: 0xa31d4f,
	waveMix: 0.14,
	lampTint: 0xb8dbc9,
	glowStrength: 0.0,
	contrast: 0.0,
	vignette: 0.01,
	particleColor: 0x37223f,
	waveMotion: 1.0,
	lampBoost: 0.0,
};

export const MOOD_TRANSITION_SECONDS = 0.34;
export const HOVER_MOOD_DEBOUNCE_MS = 110;
export const MOOD_REENABLE_DELAY_MS = 200;

export const DRAG_MOOD = {
	...BASE_MOOD,
	waveMotion: 0.92,
	waveMix: 0.1,
	vignette: 0.008,
};

export const MOOD_MAP = {
	default: BASE_MOOD,
	GitHub: {
		waveTint: 0x9aa6bc,
		waveMix: 0.64,
		lampTint: 0xba9bc7,
		glowStrength: 0.12,
		contrast: 0.01,
		vignette: 0.03,
		particleColor: 0x6d6480,
		waveMotion: 1.03,
		lampBoost: 0.1,
	},
	LinkedIn: {
		waveTint: 0x62bbff,
		waveMix: 0.74,
		lampTint: 0x62bbff,
		glowStrength: 0.18,
		contrast: 0.02,
		vignette: 0.05,
		particleColor: 0x2b6cb0,
		waveMotion: 1.08,
		lampBoost: 0.18,
	},
	Contact: {
		waveTint: 0x1cff73,
		waveMix: 0.74,
		lampTint: 0x7dffb0,
		glowStrength: 0.18,
		contrast: 0.018,
		vignette: 0.046,
		particleColor: 0x1d9d6a,
		waveMotion: 1.07,
		lampBoost: 0.16,
	},
	Blog: {
		waveTint: 0x1cff73,
		waveMix: 0.74,
		lampTint: 0x7dffb0,
		glowStrength: 0.18,
		contrast: 0.018,
		vignette: 0.046,
		particleColor: 0x1d9d6a,
		waveMotion: 1.07,
		lampBoost: 0.16,
	},
	Reflex: {
		waveTint: 0xff7f9d,
		waveMix: 0.76,
		lampTint: 0xff7f9d,
		glowStrength: 0.22,
		contrast: 0.024,
		vignette: 0.055,
		particleColor: 0xc44a73,
		waveMotion: 1.1,
		lampBoost: 0.22,
	},
	Resume: {
		waveTint: 0xf2c487,
		waveMix: 0.68,
		lampTint: 0xf2c487,
		glowStrength: 0.14,
		contrast: 0.012,
		vignette: 0.038,
		particleColor: 0xb88852,
		waveMotion: 1.04,
		lampBoost: 0.13,
	},
	Walklatro: {
		waveTint: 0xf2c46f,
		waveMix: 0.7,
		lampTint: 0xf2c46f,
		glowStrength: 0.16,
		contrast: 0.016,
		vignette: 0.04,
		particleColor: 0xc49a48,
		waveMotion: 1.05,
		lampBoost: 0.14,
	},
	Portfolio: {
		waveTint: 0x6ec6f7,
		waveMix: 0.74,
		lampTint: 0x83cbff,
		glowStrength: 0.16,
		contrast: 0.018,
		vignette: 0.045,
		particleColor: 0x3d7fad,
		waveMotion: 1.06,
		lampBoost: 0.15,
	},
	Lab: {
		waveTint: 0x38ffd0,
		waveMix: 0.74,
		lampTint: 0x38ffd0,
		glowStrength: 0.17,
		contrast: 0.019,
		vignette: 0.046,
		particleColor: 0x1d9d86,
		waveMotion: 1.07,
		lampBoost: 0.16,
	},
};

export function getMoodProfile(key) {
	return MOOD_MAP[key] || MOOD_MAP.default;
}
