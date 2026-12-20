// Set synchronously in BaseLayout, including on a history restore.
export const motionEnabled = () => document.documentElement.dataset.effects === 'on';
