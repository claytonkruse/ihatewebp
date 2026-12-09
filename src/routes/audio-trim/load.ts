// Decode an audio (or video) file into an AudioBuffer.

let sharedCtx: AudioContext | undefined;

export function getAudioContext(): AudioContext {
	sharedCtx ??= new AudioContext();
	return sharedCtx;
}

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
	const ctx = getAudioContext();
	if (ctx.state === 'suspended') await ctx.resume();
	const data = await file.arrayBuffer();
	return await ctx.decodeAudioData(data.slice(0));
}
