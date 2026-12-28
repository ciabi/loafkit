// Add public YouTube Music playlist links here. Titles load from YouTube.
export const musicSources: string[] = [
	'https://music.youtube.com/playlist?list=PLmXXXZlt0fLNP7HW9kX_6grd9SU_gqpaL&si=z-_VUyfZGLH4DYvk&drli=1'
];

export type MusicItem = {
	id: string;
	title: string;
	image: string;
	artist?: string;
	artistId?: string;
	albumId?: string;
	duration?: number;
	videoId?: string;
	url?: string;
};

export type MusicChart = { artists: MusicItem[]; albums: MusicItem[]; tracks: MusicItem[] };

export type MusicPlaylist = MusicItem & { tracks: MusicItem[]; partial: boolean };
